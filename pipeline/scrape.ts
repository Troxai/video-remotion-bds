/**
 * Step 1: Article Scraper
 *
 * Fetches a news article URL and extracts clean title + content.
 * Primary: r.jina.ai (returns clean Markdown)
 * Fallback: direct fetch + HTML-to-text extraction
 */
import { loadEnv, saveJson, logStep, logSuccess, logError } from "./utils.js";

interface ArticleOutput {
  url: string;
  title: string;
  content: string;
  publishedAt?: string;
  source: string;
}

async function fetchViaJina(url: string): Promise<ArticleOutput> {
  const jinaUrl = `https://r.jina.ai/${url}`;
  const response = await fetch(jinaUrl, {
    headers: {
      Accept: "text/markdown",
      "X-Return-Format": "markdown",
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`Jina returned HTTP ${response.status}`);
  }

  const markdown = await response.text();
  const lines = markdown.split("\n");

  // Extract title: first # heading or first non-empty line
  let title = "";
  let contentStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("# ")) {
      title = line.replace(/^#+\s*/, "").trim();
      contentStart = i + 1;
      break;
    }
  }
  if (!title) {
    // Take first meaningful line as title
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line && !line.startsWith(">") && !line.startsWith("```")) {
        title = line.slice(0, 200);
        contentStart = i + 1;
        break;
      }
    }
  }

  // Content: rest of the markdown, skip empty leading lines
  const contentLines: string[] = [];
  for (let i = contentStart; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() && contentLines.length === 0) continue;
    contentLines.push(line);
  }
  let content = contentLines.join("\n").trim();

  // Sanity check
  if (content.length < 80) {
    content = markdown; // use whole response
  }

  return {
    url,
    title: title || "Không rõ tiêu đề",
    content,
    source: "r.jina.ai",
  };
}

async function fetchViaDirect(url: string): Promise<ArticleOutput> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; VideoPipeline/1.0; +https://example.com)",
    },
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`Direct fetch returned HTTP ${response.status}`);
  }

  const html = await response.text();

  // Simple HTML-to-text: extract title and body text
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch
    ? titleMatch[1].replace(/&#x27;/g, "'").replace(/&amp;/g, "&").trim()
    : "Không rõ tiêu đề";

  // Strip all HTML tags, scripts, styles
  let text = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();

  if (text.length > 10000) {
    text = text.slice(0, 8000) + "\n\n…[nội dung rút gọn]…\n\n" + text.slice(-2000);
  }

  return {
    url,
    title,
    content: text,
    source: "direct-html",
  };
}

// ─── Main ──────────────────────────────────────────────────

async function main(): Promise<void> {
  loadEnv();
  const args = process.argv.slice(2);
  const urlIdx = args.indexOf("--url");
  if (urlIdx === -1 || !args[urlIdx + 1]) {
    console.error("Usage: tsx pipeline/scrape.ts --url <URL> [--out <path>]");
    process.exit(1);
  }

  const url = args[urlIdx + 1];
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1]
    ? args[outIdx + 1]
    : "pipeline-output/article.json";

  logStep("scrape", `Fetching: ${url}`);

  let article: ArticleOutput;
  try {
    article = await fetchViaJina(url);
    logStep("scrape", `Jina success — ${article.content.length} chars`);
  } catch (err) {
    logError(`Jina failed: ${(err as Error).message}`);
    logStep("scrape", "Falling back to direct fetch...");
    try {
      article = await fetchViaDirect(url);
      logStep("scrape", `Direct fetch success — ${article.content.length} chars`);
    } catch (err2) {
      logError(`Direct fetch also failed: ${(err2 as Error).message}`);
      process.exit(2);
    }
  }

  saveJson(outPath, article);
  logSuccess(`Saved article → ${outPath}`);
  console.log(`   Title: ${article.title.slice(0, 120)}`);
  console.log(`   Content length: ${article.content.length} chars`);
}

main().catch((err) => {
  logError(`Unhandled: ${err.message}`);
  process.exit(3);
});
