import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import type { VideoScript, ScriptSegment } from "../remotion-redesign-new/src/types/index.js";

// ─── Env loader ────────────────────────────────────────────

export function loadEnv(): void {
  // Try parent-level .env first, then remotion-redesign-new/.env
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "remotion-redesign-new", ".env"),
  ];
  let envPath = candidates.find((p) => fs.existsSync(p));
  if (!envPath) return;
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

export function getModel(): string {
  return process.env.OPENAI_MODEL || process.env.OPENAI_MODEL_PRIMARY || "gpt-4o-mini";
}

export function isReasoningModel(model: string): boolean {
  return /^(o1|o3|o4|deepseek-r1)/i.test(model);
}

// ─── I/O helpers ───────────────────────────────────────────

export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function loadJson<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    throw new Error(`Invalid JSON in ${filePath}: ${(err as Error).message}`);
  }
}

export function saveJson(filePath: string, data: unknown): void {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ─── Logging ───────────────────────────────────────────────

const COLORS: Record<string, string> = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
};

export function logStep(step: string, message: string): void {
  const ts = new Date().toLocaleTimeString("vi-VN", { hour12: false });
  console.log(
    `${COLORS.dim}${ts}${COLORS.reset} ${COLORS.bold}${COLORS.cyan}[${step}]${COLORS.reset} ${message}`,
  );
}

export function logSuccess(message: string): void {
  console.log(`${COLORS.green}✓${COLORS.reset} ${message}`);
}

export function logWarn(message: string): void {
  console.warn(`${COLORS.yellow}⚠${COLORS.reset} ${message}`);
}

export function logError(message: string): void {
  console.error(`${COLORS.red}✗${COLORS.reset} ${message}`);
}

// ─── Audio helpers ─────────────────────────────────────────

export function getAudioDuration(wavPath: string): number {
  const result = spawnSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    wavPath,
  ], { encoding: "utf-8", timeout: 5000 });

  if (result.status !== 0 || !result.stdout.trim()) {
    throw new Error(
      `ffprobe failed for ${wavPath}: ${result.stderr || "no output"}`,
    );
  }

  const duration = parseFloat(result.stdout.trim());
  if (isNaN(duration) || duration <= 0) {
    throw new Error(`Invalid duration from ffprobe for ${wavPath}: ${result.stdout}`);
  }
  return duration;
}

// ─── Path helpers ──────────────────────────────────────────

export function resolveAudioPath(
  segmentIndex: number,
): { publicPath: string; diskPath: string } {
  const publicPath = `audio/scene-${segmentIndex + 1}.wav`;
  const diskPath = path.resolve(process.cwd(), "public", publicPath);
  return { publicPath, diskPath };
}

// ─── Validation ────────────────────────────────────────────

const EXPECTED_SEGMENT_ORDER: ScriptSegment["type"][] = [
  "hook",
  "context",
  "facts",
  "mechanism",
  "impact",
  "risk",
  "watchpoint",
  "cta",
];

export function validateScript(script: VideoScript): string[] {
  const errors: string[] = [];

  // Top-level required fields
  if (!script.title || typeof script.title !== "string") {
    errors.push("Missing or invalid 'title'");
  }
  if (!script.mainThesis || typeof script.mainThesis !== "string") {
    errors.push("Missing or invalid 'mainThesis'");
  }

  // Segments
  if (!Array.isArray(script.segments)) {
    errors.push("'segments' must be an array");
    return errors;
  }

  if (script.segments.length < 8) {
    errors.push(`Expected 8 segments, got ${script.segments.length}`);
  }

  for (let i = 0; i < Math.min(script.segments.length, 8); i++) {
    const seg = script.segments[i];
    const label = `segments[${i}] (${seg?.type ?? "unknown"})`;

    if (seg.type !== EXPECTED_SEGMENT_ORDER[i]) {
      errors.push(
        `${label}: expected type "${EXPECTED_SEGMENT_ORDER[i]}", got "${seg.type}"`,
      );
    }
    if (!seg.narration || typeof seg.narration !== "string") {
      errors.push(`${label}: missing or empty 'narration'`);
    }
    if (typeof seg.durationSeconds !== "number" || seg.durationSeconds < 5) {
      errors.push(`${label}: durationSeconds must be >= 5, got ${seg.durationSeconds}`);
    }
  }

  return errors;
}

/**
 * Attempt to repair common GPT output issues.
 * - Truncates to exactly 8 segments
 * - Fills missing required fields with safe defaults
 */
export function repairScript(raw: unknown): VideoScript {
  const data = raw as Record<string, unknown>;

  // Fix segments array
  let segments: unknown[] = Array.isArray(data.segments) ? data.segments : [];
  if (segments.length > 8) {
    segments = segments.slice(0, 8);
  }
  while (segments.length < 8) {
    const idx = segments.length;
    segments.push({
      type: EXPECTED_SEGMENT_ORDER[idx],
      durationSeconds: 10,
      narration: `Nội dung cảnh ${idx + 1}`,
      visualNote: "",
      chartType: "none",
      visualDsl: {
        layout: "statement",
        conclusion: "",
        items: [],
        revealOrder: [],
      },
    });
  }

  return {
    title: String(data.title ?? "Tin Bất Động Sản"),
    angle: (["DONG_Y", "PHAN_BIEN", "CANH_BAO", "CO_HOI", "TRUNG_LAP"].includes(
      data.angle as string,
    )
      ? data.angle
      : "TRUNG_LAP") as VideoScript["angle"],
    mainThesis: String(data.mainThesis ?? ""),
    totalDuration: Number(data.totalDuration) || 90,
    segments: segments as VideoScript["segments"],
    suggestedHashtags: Array.isArray(data.suggestedHashtags)
      ? (data.suggestedHashtags as string[])
      : ["#GocNhinDaChieu"],
    keywords: Array.isArray(data.keywords)
      ? (data.keywords as string[])
      : [],
    dataHeadline: typeof data.dataHeadline === "string" ? data.dataHeadline : undefined,
    heroStat: typeof data.heroStat === "string" ? data.heroStat : undefined,
    heroStatLabel: typeof data.heroStatLabel === "string" ? data.heroStatLabel : undefined,
  };
}

// ─── Slug ──────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đ]/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "video";
}
