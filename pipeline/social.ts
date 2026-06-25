/**
 * Step 6: Social Media Content Generator
 *
 * Reads VideoScript → generates optimized titles, descriptions, hashtags
 * for Facebook, YouTube, TikTok. Saves alongside video output.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { loadEnv, loadJson, saveJson, ensureDir, logStep, logSuccess, logError } from "./utils.js";
import type { VideoScript } from "../gnpc_remotion/src/types.js";

interface SocialPost {
  title: string;
  description: string;
  hashtags: string[];
}

interface SocialOutput {
  videoTitle: string;
  videoFile: string;
  durationSeconds: number;
  facebook: SocialPost;
  youtube: SocialPost;
  tiktok: SocialPost;
}

function generateSocialContent(script: VideoScript, videoFile: string): SocialOutput {
  const title = script.title;
  const thesis = script.mainThesis || "";
  const angleLabel: Record<string, string> = {
    DONG_Y: "Đồng ý", PHAN_BIEN: "Phản biện", CANH_BAO: "Cảnh báo",
    CO_HOI: "Cơ hội", TRUNG_LAP: "Trung lập",
  };
  const angle = angleLabel[script.angle] || script.angle;
  const hashtags = script.suggestedHashtags || [];
  const allTags = [...new Set([...hashtags, "#GocNhinDaChieu", "#BatDongSan", "#PhanTich"])];
  const duration = script.totalDuration;

  // Extract key numbers from segments for engaging titles
  const keyStats = script.segments
    .filter(s => s.keyNumber)
    .map(s => s.keyNumber)
    .slice(0, 2);

  // ── Facebook (engaging, clean) ──
  const fbTitle = `🔥 ${title} | Góc Nhìn Đa Chiều`;
  const fbDesc = [
    `📊 ${thesis}`,
    ``,
    `💬 Bạn nghĩ sao về vấn đề này? Comment bên dưới nhé!`,
    ``,
    `🔔 Like & Follow Góc Nhìn Đa Chiều để cập nhật phân tích mới nhất.`,
  ].join("\n");
  const fbHashtags = allTags.slice(0, 5);

  // ── YouTube (SEO only: title + description + hashtags) ──
  const ytTitle = `${title} | Phân Tích BĐS | Góc Nhìn Đa Chiều`;
  const ytDesc = thesis;
  const ytHashtags = allTags.slice(0, 10);

  // ── TikTok (engaging like Facebook, TikTok hashtags) ──
  const ttTitle = fbTitle; // same as Facebook for engagement
  const ttDesc = [
    `${thesis.slice(0, 120)}`,
    ``,
    `👀 Xem hết video để hiểu rõ!`,
    `💬 Comment ý kiến của bạn 👇`,
  ].join("\n");
  const ttHashtags = [
    ...allTags.slice(0, 3),
    "#xuhuong", "#fyp", "#learnontiktok", "#tainangso",
  ];

  return {
    videoTitle: title,
    videoFile,
    durationSeconds: duration,
    facebook: { title: fbTitle, description: fbDesc, hashtags: fbHashtags },
    youtube: { title: ytTitle, description: ytDesc, hashtags: ytHashtags },
    tiktok: { title: ttTitle, description: ttDesc, hashtags: ttHashtags },
  };
}

// ─── Main ──────────────────────────────────────────────────
async function main() {
  loadEnv();
  const args = process.argv.slice(2);
  const scriptIdx = args.indexOf("--script");
  const scriptPath = scriptIdx !== -1 && args[scriptIdx + 1] ? args[scriptIdx + 1] : "pipeline-output/script-final.json";
  const videoIdx = args.indexOf("--video");
  const videoFile = videoIdx !== -1 && args[videoIdx + 1] ? args[videoIdx + 1] : "";

  logStep("social", "Loading script...");
  const script = loadJson<VideoScript>(scriptPath);

  const output = generateSocialContent(script, videoFile);

  // Save as JSON
  const outDir = path.resolve(process.cwd(), "pipeline-output");
  ensureDir(outDir);
  saveJson(path.join(outDir, "social-content.json"), output);

  // Also save individual text files for easy copy-paste
  const slug = (script.title || "video").toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

  for (const platform of ["facebook", "youtube", "tiktok"] as const) {
    const post = output[platform];
    const text = [
      post.title,
      "",
      post.description,
      "",
      post.hashtags.join(" "),
    ].join("\n");
    fs.writeFileSync(path.join(outDir, `social-${platform}-${slug}.txt`), text, "utf-8");
  }

  logSuccess(`Social content saved → pipeline-output/social-*.txt`);
  console.log(`   Facebook: ${output.facebook.title.slice(0, 60)}...`);
  console.log(`   YouTube:  ${output.youtube.title.slice(0, 60)}...`);
  console.log(`   TikTok:   ${output.tiktok.title.slice(0, 60)}...`);
}

main().catch((err) => {
  logError(`Social step failed: ${err.message}`);
  process.exit(1);
});
