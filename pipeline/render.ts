/**
 * Step 5: Remotion Render
 *
 * Bundles the Remotion project and renders the final MP4.
 * Requires the pipeline to have produced script-final.json first.
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import * as path from "node:path";
import * as fs from "node:fs";
import {
  loadEnv,
  loadJson,
  ensureDir,
  logStep,
  logSuccess,
  logError,
  slugify,
} from "./utils.js";
import type { VideoScript } from "../gnpc_remotion/src/types.js";

// ─── Main ──────────────────────────────────────────────────

async function main(): Promise<void> {
  loadEnv();
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");

  // Determine script path
  const scriptIdx = args.indexOf("--script");
  const scriptPath = scriptIdx !== -1 && args[scriptIdx + 1]
    ? args[scriptIdx + 1]
    : "pipeline-output/script-final.json";

  if (!fs.existsSync(scriptPath)) {
    logError(
      `Script not found: ${scriptPath}\n` +
      "Run the TTS step first: tsx pipeline/tts.ts",
    );
    process.exit(1);
  }

  const script = loadJson<VideoScript>(scriptPath);
  const slug = slugify(script.title);
  const outputPath = outIdx !== -1 && args[outIdx + 1]
    ? args[outIdx + 1]
    : `rendered/${slug}.mp4`;

  ensureDir(path.dirname(path.resolve(process.cwd(), outputPath)));

  logStep("render", `Script: "${script.title}"`);
  logStep("render", `Duration: ${script.totalDuration}s`);

  const cwd = path.resolve(process.cwd(), "gnpc_remotion");

  // Overwrite example.json with pipeline script so Root.tsx imports it directly
  const scriptTarget = path.resolve(cwd, "src", "data", "example.json");
  fs.writeFileSync(scriptTarget, JSON.stringify(script, null, 2), "utf-8");
  logStep("render", `Script written → data/example.json`);

  logStep("render", "Bundling Remotion project...");

  const entryPoint = path.resolve(cwd, "src/index.ts");

  const bundled = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  logStep("render", `Bundled OK, selecting composition...`);

  const composition = await selectComposition({
    serveUrl: bundled,
    id: "GocNhinDaChieu",
  });

  if (!composition) {
    logError('Composition "GocNhinDaChieu" not found. Check src/Root.tsx.');
    process.exit(2);
  }

  logStep("render", `Composition: ${composition.id} (${composition.durationInFrames} frames @ ${composition.fps}fps)`);
  logStep("render", `Rendering → ${outputPath} ...`);

  const startTime = Date.now();

  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: path.resolve(process.cwd(), outputPath),
    inputProps: { script },
    chromiumOptions: {},
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const stat = fs.statSync(path.resolve(process.cwd(), outputPath));
  const sizeMB = (stat.size / (1024 * 1024)).toFixed(1);

  logSuccess(`Rendered in ${elapsed}s → ${outputPath} (${sizeMB} MB)`);
}

main().catch((err) => {
  logError(`Render failed: ${err.message}`);
  if (err.stack) console.error(err.stack);
  process.exit(3);
});
