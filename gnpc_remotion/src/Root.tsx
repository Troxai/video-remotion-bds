import React from "react";
import { Composition } from "remotion";
import { GocNhinVideo } from "./Video";
import { buildTimeline } from "./lib/timing";
import { hashString } from "./lib/hash";
import type { SegmentType, VideoScript } from "./types";
import exampleScript from "./data/example.json";

const FPS = 30;

// Available variants per scene type (from variants.ts)
const VARIANT_KEYS: Record<SegmentType, string[]> = {
  hook: ["equation", "mono", "ticker", "diagonal", "stack", "ring"],
  context: ["split", "orbit", "constellation", "spotlight", "strata", "fandeck", "grid"],
  facts: ["bars", "hbars", "lollipop", "ranking", "hero", "bubble"],
  mechanism: ["stepper", "chevron", "path", "cardflow", "progress", "timeline"],
  impact: ["auto", "hero", "gauge", "chips", "quote", "radial"],
  risk: ["boundary", "scale", "ledger", "warningfirst", "quadrant", "meter"],
  watchpoint: ["rows", "timeline", "checklist", "columns", "questions", "radar"],
  cta: ["checklist"],
};

// Mulberry32 PRNG seeded from title hash
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickVariants(title: string): Partial<Record<SegmentType, string>> {
  const seed = hashString(title);
  const rand = mulberry32(seed);
  const picked: Partial<Record<SegmentType, string>> = {};
  for (const [type, keys] of Object.entries(VARIANT_KEYS)) {
    const arr = keys as string[];
    picked[type as SegmentType] = arr[Math.floor(rand() * arr.length)]!;
  }
  return picked;
}

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="GocNhinDaChieu"
      component={GocNhinVideo}
      durationInFrames={1800}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{
        script: exampleScript as unknown as VideoScript,
        variants: pickVariants((exampleScript as any).title ?? ""),
      }}
      calculateMetadata={({ props }) => {
        const script = props.script as VideoScript;
        const tl = buildTimeline(script.segments, FPS);
        const total = tl.reduce((a, t) => a + t.durationInFrames, 0);
        // Re-pick variants based on actual script title (for pipeline overrides)
        const variants = pickVariants(script.title);
        return { durationInFrames: Math.max(total, 1), props: { ...props, variants } };
      }}
    />
  );
};
