const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const articleUrl = process.argv[2];
const outDir = process.argv[3] || 'public/media/generated';

if (!articleUrl) {
  console.error('Usage: node scrape_vne_images.js <article-url> [out-dir]');
  process.exit(1);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36');

  // First, navigate and get article image src values
  await page.goto(articleUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  // Get all image URLs from the article content area only
  const articleImageUrls = await page.evaluate(() => {
    const urls = [];
    // VNExpress content is in .fck_detail or article.fck_detail
    const content = document.querySelector('.fck_detail, article.fck_detail, .detail-content, .article-content, article');
    if (!content) return urls;
    const imgs = content.querySelectorAll('img');
    imgs.forEach(img => {
      const src = img.src || img.getAttribute('data-src') || img.getAttribute('srcset') || '';
      if (src && src.startsWith('http')) {
        // Skip tiny icons, logos
        if (!src.includes('logo') && !src.includes('icon') && !src.includes('avatar')) {
          // Get first URL from srcset if needed
          const firstUrl = src.split(/[\s,]+/)[0].split('?')[0];
          if (firstUrl && firstUrl.startsWith('http')) {
            urls.push(firstUrl);
          }
        }
      }
    });
    return urls;
  });

  console.log('Content image URLs found: ' + articleImageUrls.length);
  articleImageUrls.slice(0, 5).forEach(u => console.log('  ' + u.substring(0, 100)));

  if (articleImageUrls.length === 0) {
    console.log('No article images found');
    await browser.close();
    process.exit(0);
  }

  // Now reload and capture ONLY these specific images from network
  const targetUrls = new Set(articleImageUrls);
  let count = 0;

  page.on('response', async (response) => {
    const url = response.url().split('?')[0]; // normalize
    if (!targetUrls.has(url)) return;
    targetUrls.delete(url); // only save once per URL

    const ct = response.headers()['content-type'] || '';
    if (!ct.startsWith('image/')) return;

    try {
      const buffer = await response.buffer();
      if (buffer.length > 30000) {
        const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 10);
        const ext = ct.includes('webp') ? 'webp' : 'jpg';
        const fname = 'vne-' + hash + '.' + ext;
        fs.writeFileSync(path.join(outDir, fname), buffer);
        count++;
        console.log('Saved: ' + fname + ' (' + buffer.length + 'B)');
      }
    } catch(e) {}
  });

  // Reload to trigger network requests
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  await browser.close();
  console.log('Done: ' + count + ' article images');
})();
