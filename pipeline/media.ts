/**
 * Step 3: Media fetcher — downloads article images for video backgrounds.
 * Saves to gnpc_remotion/public/media/generated/ and assigns to segments.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { loadEnv, loadJson, saveJson, ensureDir, logStep, logSuccess, logError, logWarn } from "./utils.js";
import type { VideoScript, Segment } from "../gnpc_remotion/src/types.js";

interface ArticleOutput { url: string; title: string; content: string }
interface ImageCandidate { url: string; width?: number; height?: number }

async function fetchArticleImages(articleUrl: string): Promise<ImageCandidate[]> {
  const images = new Set<string>();
  const hostname = new URL(articleUrl).hostname;

  // Try HTML directly first (better for sites with lazy-loaded images)
  try {
    const htmlRes = await fetch(articleUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" },
      signal: AbortSignal.timeout(15_000),
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      // Extract from srcset, data-src, and img src
      const patterns = [
        /srcset="([^"]+)"/gi,
        /data-src="([^"]+)"/gi,
        /<img[^>]+src="([^"]+)"[^>]*>/gi,
      ];
      for (const regex of patterns) {
        let match;
        while ((match = regex.exec(html)) !== null) {
          // srcset can have multiple URLs: "url1 1200w, url2 800w"
          const urls = match[1].split(/[\s,]+/).filter(u => u.startsWith("http"));
          for (const u of urls) {
            if (u.match(/\.(jpg|jpeg|png|webp)/i) || u.includes("/202")) {
              images.add(u.split("?")[0]);
            }
          }
        }
      }
    }
  } catch { /* fallback to Jina */ }

  // Always also try Jina for additional images (some CDNs block direct access)
  try {
    const jinaUrl = `https://r.jina.ai/${articleUrl}`;
    const res = await fetch(jinaUrl, {
      headers: { Accept: "text/markdown", "X-Return-Format": "markdown" },
      signal: AbortSignal.timeout(20_000),
    });
    if (res.ok) {
      const md = await res.text();
      const imgRegex = /!\[.*?\]\((https?:\/\/[^\s)]+\.(?:jpg|jpeg|png|webp)[^\s)]*)\)/gi;
      let match;
      while ((match = imgRegex.exec(md)) !== null) {
        const url = match[1].split("?")[0];
        if (!url.includes("logo") && !url.includes("icon") && !url.includes("avatar")) {
          images.add(url);
        }
      }
    }
  } catch { /* ok */ }

  // Filter out logos, icons, tiny images
  const filtered = Array.from(images).filter(url =>
    !url.includes("logo") && !url.includes("icon") && !url.includes("avatar")
    && !url.includes("Download") && !url.includes("graphics/nguon")
  );

  logStep("media", `Found ${filtered.length} article image candidates`);
  return filtered.slice(0, 8).map(url => ({ url }));
}

async function downloadImage(candidate: ImageCandidate, destDir: string, prefix: string, articleUrl?: string): Promise<string | null> {
  try {
    const referer = articleUrl || "https://vnexpress.net/";
    const res = await fetch(candidate.url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        "Referer": referer,
        "Accept": "image/avif,image/webp,image/*,*/*",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 30000) return null; // skip tiny icons < 30KB

    const hash = createHash("md5").update(candidate.url).digest("hex").slice(0, 10);

    // Check image dimensions — real photos are wide, ads are narrow
    const tmpFile = path.join(destDir, `.tmp-${hash}`);
    fs.writeFileSync(tmpFile, buffer);
    try {
      const probe = spawnSync("ffprobe", ["-v","error","-show_entries","stream=width,height","-of","csv=p=0", tmpFile],
        { encoding: "utf-8", timeout: 5000 });
      const dims = probe.stdout.trim().split(",");
      const w = parseInt(dims[0]) || 0;
      const h = parseInt(dims[1]) || 0;
      if (w < 400 || h < 300) { fs.unlinkSync(tmpFile); return null; } // skip tiny icons/banners
    } catch { fs.unlinkSync(tmpFile); return null; }
    fs.unlinkSync(tmpFile);

    const ext = contentType.includes("webp") ? "webp" : "jpg";
    const filename = `${prefix}-${hash}.${ext}`;
    const filepath = path.join(destDir, filename);
    fs.writeFileSync(filepath, buffer);

    return `media/generated/${filename}`;
  } catch {
    return null;
  }
}

// ─── Main ──────────────────────────────────────────────────
async function main() {
  loadEnv();
  const args = process.argv.slice(2);
  const articleIdx = args.indexOf("--article");
  const articlePath = articleIdx !== -1 && args[articleIdx + 1] ? args[articleIdx + 1] : "pipeline-output/article.json";
  const scriptIdx = args.indexOf("--script");
  const scriptPath = scriptIdx !== -1 && args[scriptIdx + 1] ? args[scriptIdx + 1] : "pipeline-output/script-gpt.json";
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : "pipeline-output/script-with-media.json";

  logStep("media", "Loading article and script...");
  const article = loadJson<ArticleOutput>(articlePath);
  const script = loadJson<VideoScript>(scriptPath);

  if (!article.url) {
    logWarn("No article URL — skipping media fetch");
    saveJson(outPath, script);
    return;
  }

  // Dest dir: gnpc_remotion/public/media/generated/
  const destDir = path.resolve(process.cwd(), "gnpc_remotion", "public", "media", "generated");
  ensureDir(destDir);

  const prefix = (article.title || "article")
    .toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

  logStep("media", "Fetching article images...");
  const candidates = await fetchArticleImages(article.url);

  if (candidates.length === 0) {
    logWarn("No images found — using gradient background fallback");
    saveJson(outPath, script);
    return;
  }

  // Download images and assign to scenes
  const paths: string[] = [];
  for (const c of candidates) {
    const p = await downloadImage(c, destDir, prefix, article.url);
    if (p) paths.push(p);
    if (paths.length >= 5) break;
  }

  logStep("media", `Downloaded ${paths.length} images`);

  // Assign to segments (round-robin)
  const segments = script.segments as Segment[];
  for (let i = 0; i < segments.length; i++) {
    if (segments[i].type === "cta") {
      segments[i].backgroundImage = "media/goc-nhin-da-chieu-brand.jpg";
    } else if (paths.length > 0) {
      segments[i].backgroundImage = paths[i % paths.length];
      // Cycle crop positions for single-image variety
      const positions = ["center", "top center", "bottom center", "left center", "right center"];
      segments[i].backgroundPosition = positions[i % positions.length];
    }
  }

  saveJson(outPath, script);
  logSuccess(`Media assigned → ${outPath}`);
}

main().catch((err) => {
  logError(`Media step failed: ${err.message}`);
  process.exit(1);
});
