/**
 * Pipeline Orchestrator: Link Báo → GPT → TTS → Remotion
 *
 * Usage:
 *   tsx pipeline/index.ts --url "https://vnexpress.net/bai-bao"
 *   tsx pipeline/index.ts --url "..." --from gpt
 *   tsx pipeline/index.ts --url "..." --skip-render
 *   tsx pipeline/index.ts --url "..." --only tts
 *   tsx pipeline/index.ts --url "..." --force  # redo all steps
 */
import OpenAI from "openai";
import * as path from "node:path";
import * as fs from "node:fs";
import { spawnSync } from "node:child_process";
import {
  loadEnv,
  getModel,
  loadJson,
  saveJson,
  ensureDir,
  logStep,
  logSuccess,
  logError,
  logWarn,
  slugify,
} from "./utils.js";
import type { VideoScript } from "../gnpc_remotion/src/types.js";
// Media step: not available in new template — using fallback bg images

// ─── Types ─────────────────────────────────────────────────

interface MetadataJson {
  url: string;
  startedAt: string;
  completedSteps: string[];
  timings: Record<string, number>;
  errors: string[];
}

interface ArticleOutput {
  url: string;
  title: string;
  content: string;
  publishedAt?: string;
  source: string;
}

// ─── CLI parsing ───────────────────────────────────────────

function parseArgs(): {
  url: string;
  from: string;
  only: string | null;
  force: boolean;
  skipMedia: boolean;
  skipRender: boolean;
} {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : undefined;
  };

  const url = get("--url");
  if (!url) {
    console.error(
      "Usage: tsx pipeline/index.ts --url <URL> [options]\n" +
      "\nOptions:\n" +
      "  --from <step>     Resume from step: scrape | gpt | media | tts | render\n" +
      "  --only <step>     Run only one step\n" +
      "  --skip-media      Skip background image fetching\n" +
      "  --skip-render     Skip final Remotion render\n" +
      "  --force           Force re-run all steps (ignore checkpoints)\n" +
      "\nSteps: scrape → gpt → media → tts → render",
    );
    process.exit(1);
  }

  return {
    url,
    from: get("--from") ?? "scrape",
    only: get("--only") ?? null,
    force: args.includes("--force"),
    skipMedia: args.includes("--skip-media"),
    skipRender: args.includes("--skip-render"),
  };
}

// ─── Step runner helpers ───────────────────────────────────

function shouldRun(step: string, opts: ReturnType<typeof parseArgs>): boolean {
  if (opts.only) return opts.only === step;
  const stepOrder = ["scrape", "gpt", "media", "tts", "render"];
  return stepOrder.indexOf(step) >= stepOrder.indexOf(opts.from);
}

function isCheckpointDone(filePath: string, force: boolean): boolean {
  return !force && fs.existsSync(filePath);
}

function runTsx(script: string, args: string[]): void {
  const result = spawnSync("npx", ["tsx", script, ...args], {
    cwd: process.cwd(),
    stdio: "inherit",
  });
  if (result.status !== 0) {
    throw new Error(`${script} exited with code ${result.status}`);
  }
}

// ─── Main orchestrator ─────────────────────────────────────

async function main(): Promise<void> {
  loadEnv();
  const opts = parseArgs();
  const startedAt = new Date().toISOString();

  console.log("\n🎬 Pipeline: Link Báo → GPT → TTS → Remotion");
  console.log(`   URL: ${opts.url}`);
  console.log(`   Mode: ${opts.only ? `only ${opts.only}` : `from ${opts.from}`}`);
  console.log("");

  // Init metadata
  ensureDir("pipeline-output");
  const meta: MetadataJson = {
    url: opts.url,
    startedAt,
    completedSteps: [],
    timings: {},
    errors: [],
  };

  const checkpointDir = path.resolve(process.cwd(), "pipeline-output");

  // ── Step 1: Scrape ───────────────────────────────────────
  if (shouldRun("scrape", opts)) {
    const outFile = path.join(checkpointDir, "article.json");

    if (isCheckpointDone(outFile, opts.force)) {
      logStep("scrape", "SKIP (article.json exists)");
    } else {
      const t0 = Date.now();
      try {
        runTsx("pipeline/scrape.ts", ["--url", opts.url, "--out", outFile]);
        meta.timings.scrape = Date.now() - t0;
        meta.completedSteps.push("scrape");
      } catch (err) {
        meta.errors.push(`scrape: ${(err as Error).message}`);
        throw err;
      }
    }
  }

  // ── Step 2: GPT ──────────────────────────────────────────
  if (shouldRun("gpt", opts)) {
    const inFile = path.join(checkpointDir, "article.json");
    const outFile = path.join(checkpointDir, "script-gpt.json");

    if (!fs.existsSync(inFile)) {
      logError("article.json not found. Run scrape step first.");
      process.exit(1);
    }

    if (isCheckpointDone(outFile, opts.force)) {
      logStep("gpt", "SKIP (script-gpt.json exists)");
    } else {
      const t0 = Date.now();
      try {
        runTsx("pipeline/gpt.ts", ["--in", inFile, "--out", outFile]);
        meta.timings.gpt = Date.now() - t0;
        meta.completedSteps.push("gpt");
      } catch (err) {
        meta.errors.push(`gpt: ${(err as Error).message}`);
        throw err;
      }
    }
  }

  // ── Step 3: Media (background images) ────────────────────
  if (shouldRun("media", opts) && !opts.skipMedia) {
    const articleFile = path.join(checkpointDir, "article.json");
    const gptFile = path.join(checkpointDir, "script-gpt.json");
    const outFile = path.join(checkpointDir, "script-with-media.json");

    if (isCheckpointDone(outFile, opts.force)) {
      logStep("media", "SKIP (script-with-media.json exists)");
    } else {
      const t0 = Date.now();
      try {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
          logWarn("OPENAI_API_KEY not set — skipping media step (no image ranking)");
          // Copy GPT output forward
          fs.copyFileSync(gptFile, outFile);
        } else {
          const client = new OpenAI({ apiKey });
          const article = loadJson<ArticleOutput>(articleFile);
          const script = loadJson<VideoScript>(gptFile);

          logStep("media", "Fetching and assigning background images...");
          const model = getModel();
          logStep("media", `Using model: ${model}`);
          const result = await prepareSceneMedia(
            client,
            model,
            { url: article.url, title: article.title, content: article.content },
            script,
          );

          if (result.issues.length > 0) {
            for (const issue of result.issues) {
              logWarn(`Media issue: ${issue.message}`);
            }
          }

          saveJson(outFile, result.script);
          logSuccess(`Media assigned for ${result.assets.length} assets`);
        }
        meta.timings.media = Date.now() - t0;
        meta.completedSteps.push("media");
      } catch (err) {
        logError(`Media step failed: ${(err as Error).message}`);
        meta.errors.push(`media: ${(err as Error).message}`);
        // Non-fatal: copy GPT output forward
        if (fs.existsSync(gptFile) && !fs.existsSync(outFile)) {
          logStep("media", "Falling back to GPT output without media...");
          fs.copyFileSync(gptFile, outFile);
        }
      }
    }
  }

  // Determine input for TTS step
  const mediaFile = path.join(checkpointDir, "script-with-media.json");
  const gptFile = path.join(checkpointDir, "script-gpt.json");
  const ttsInputFile = fs.existsSync(mediaFile) ? mediaFile : gptFile;

  // ── Step 4: TTS ──────────────────────────────────────────
  if (shouldRun("tts", opts)) {
    const outFile = path.join(checkpointDir, "script-final.json");

    if (isCheckpointDone(outFile, opts.force)) {
      logStep("tts", "SKIP (script-final.json exists)");
    } else {
      const t0 = Date.now();
      try {
        runTsx("pipeline/tts.ts", ["--in", ttsInputFile, "--out", outFile]);
        meta.timings.tts = Date.now() - t0;
        meta.completedSteps.push("tts");
      } catch (err) {
        meta.errors.push(`tts: ${(err as Error).message}`);
        throw err;
      }
    }
  }

  // ── Step 5: Render ───────────────────────────────────────
  if (shouldRun("render", opts) && !opts.skipRender) {
    const scriptFile = path.join(checkpointDir, "script-final.json");

    if (!fs.existsSync(scriptFile)) {
      logError("script-final.json not found. Run TTS step first.");
      process.exit(1);
    }

    const script = loadJson<VideoScript>(scriptFile);
    const videoSlug = slugify(script.title);
    const outFile = `rendered/${videoSlug}.mp4`;

    if (isCheckpointDone(path.resolve(process.cwd(), outFile), opts.force)) {
      logStep("render", `SKIP (${outFile} exists)`);
    } else {
      const t0 = Date.now();
      try {
        runTsx("pipeline/render.ts", ["--script", scriptFile, "--out", outFile]);
        meta.timings.render = Date.now() - t0;
        meta.completedSteps.push("render");
      } catch (err) {
        meta.errors.push(`render: ${(err as Error).message}`);
        throw err;
      }
    }
  }

  // ── Summary ──────────────────────────────────────────────
  saveJson(path.join(checkpointDir, "metadata.json"), meta);

  const totalSec = Object.values(meta.timings).reduce((a, b) => a + b, 0);
  console.log("");
  logSuccess(`Pipeline complete!`);
  console.log(`   Steps: ${meta.completedSteps.join(" → ")}`);
  console.log(`   Total time: ${(totalSec / 1000).toFixed(1)}s`);
  if (meta.errors.length > 0) {
    console.log(`   Warnings: ${meta.errors.length}`);
    for (const e of meta.errors) console.log(`     - ${e}`);
  }
  console.log("");
}

main().catch((err) => {
  logError(`Pipeline failed: ${err.message}`);
  process.exit(1);
});
