/**
 * Step 4: TTS Audio Generator
 *
 * Supports 2 backends:
 *   - openai: OpenAI TTS (cloud, fast)
 *   - vieneu: VieNeu-TTS giọng Đoan (local GPU VPS, chất lượng cao)
 *
 * Auto-detect: nếu có tts_vieneu.py → dùng vieneu, ngược lại → OpenAI.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import {
  loadEnv,
  loadJson,
  saveJson,
  ensureDir,
  logStep,
  logSuccess,
  logError,
  logWarn,
  getAudioDuration,
  resolveAudioPath,
} from "./utils.js";
import type { VideoScript } from "../gnpc_remotion/src/types.js";

function isVieneuAvailable(): boolean {
  const wrapperPath = path.resolve(process.cwd(), "pipeline", "tts_vieneu.py");
  return fs.existsSync(wrapperPath);
}

async function generateOpenAI(script: VideoScript, force: boolean): Promise<VideoScript> {
  const OpenAI = (await import("openai")).default;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const client = new OpenAI({ apiKey });
  const segments = script.segments;

  const tasks = segments.map(async (segment, i) => {
    const { publicPath, diskPath } = resolveAudioPath(i);
    if (!force && fs.existsSync(diskPath)) {
      try {
        segment.audioDurationSeconds = getAudioDuration(diskPath);
        segment.audioSrc = publicPath;
        logStep("tts", `Scene ${i + 1}: SKIP (${segment.audioDurationSeconds.toFixed(1)}s)`);
        return;
      } catch { /* regenerate */ }
    }
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await client.audio.speech.create({
          model: "tts-1", voice: "alloy", input: segment.narration,
          response_format: "wav", speed: 1.0,
        });
        const buffer = Buffer.from(await response.arrayBuffer());
        ensureDir(path.dirname(diskPath));
        fs.writeFileSync(diskPath, buffer);
        segment.audioDurationSeconds = getAudioDuration(diskPath);
        segment.audioSrc = publicPath;
        logStep("tts", `Scene ${i + 1}: ${segment.audioDurationSeconds.toFixed(1)}s (OpenAI)`);
        return;
      } catch (err) {
        if (attempt >= 3) {
          logError(`Scene ${i + 1} FAILED: ${(err as Error).message}`);
          segment.audioDurationSeconds = Math.max(8, Math.round(segment.narration.split(/\s+/).length / 2.8));
          segment.audioSrc = undefined;
        } else {
          await new Promise(r => setTimeout(r, 1000));
        }
      }
    }
  });
  await Promise.all(tasks);
  return script;
}

function generateVieNeu(script: VideoScript, force: boolean): VideoScript {
  const scriptPath = path.resolve(process.cwd(), "pipeline-output", "script-gpt.json");
  const outDir = path.resolve(process.cwd(), "public", "audio");

  // Save script temporarily for Python batch
  saveJson(scriptPath, script);
  ensureDir(outDir);

  if (force) {
    // Remove existing wavs
    for (let i = 0; i < 8; i++) {
      const { diskPath } = resolveAudioPath(i);
      try { fs.unlinkSync(diskPath); } catch { /* ok */ }
    }
  }

  logStep("tts", "Calling VieNeu-TTS (giọng Đoan, speed 1.15, warm)...");
  const result = spawnSync("python3", [
    path.resolve(process.cwd(), "pipeline", "tts_vieneu.py"),
    "--batch", scriptPath,
    "--out-dir", outDir,
  ], { encoding: "utf-8", timeout: 300000, stdio: "pipe" });

  if (result.stdout) console.log(result.stdout);
  if (result.stderr) console.error(result.stderr);

  if (result.status !== 0) {
    throw new Error(`VieNeu TTS failed with code ${result.status}`);
  }

  // Reload updated script
  const finalPath = scriptPath.replace(".json", "") + "-final.json";
  const updated = loadJson<VideoScript>(finalPath);
  return updated;
}

// ─── Main ──────────────────────────────────────────────────
async function main() {
  loadEnv();
  const args = process.argv.slice(2);
  const inIdx = args.indexOf("--in");
  const inPath = inIdx !== -1 && args[inIdx + 1] ? args[inIdx + 1] : "pipeline-output/script-gpt.json";
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : "pipeline-output/script-final.json";
  const force = args.includes("--force");
  const backend = args.includes("--vieneu") ? "vieneu" : args.includes("--openai") ? "openai" : (isVieneuAvailable() ? "vieneu" : "openai");

  logStep("tts", `Backend: ${backend}`);
  logStep("tts", "Loading script...");
  const script = loadJson<VideoScript>(inPath);

  let result: VideoScript;
  if (backend === "vieneu") {
    result = generateVieNeu(script, force);
  } else {
    result = await generateOpenAI(script, force);
  }

  // Recalculate total
  const total = result.segments.reduce((s, seg) => s + (seg.audioDurationSeconds ?? seg.durationSeconds), 0);
  result.totalDuration = Math.round(Math.max(total, 60));

  saveJson(outPath, result);
  logSuccess(`Saved → ${outPath}`);
  console.log(`   Total audio: ${total.toFixed(1)}s`);
}

main().catch((err) => {
  logError(`TTS failed: ${err.message}`);
  process.exit(2);
});
