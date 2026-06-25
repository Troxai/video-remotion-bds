import type { Segment } from "../types";

export interface SceneTiming { from: number; durationInFrames: number; }

export function effectiveSeconds(seg: Segment): number {
  return Math.max(seg.audioDurationSeconds ?? seg.durationSeconds ?? 8, 4);
}

export function buildTimeline(segments: Segment[], fps: number): SceneTiming[] {
  let cursor = 0;
  return segments.map((seg) => {
    const durationInFrames = Math.round(effectiveSeconds(seg) * fps);
    const t: SceneTiming = { from: cursor, durationInFrames };
    cursor += durationInFrames;
    return t;
  });
}

function extractCue(voiceCue?: string): string | null {
  if (!voiceCue) return null;
  const m = voiceCue.match(/['"]([^'"]+)['"]/);
  return m ? m[1].trim() : null;
}

// Voice-synced reveal: items appear at word position, compressed into first 70% of scene
export function revealFrame(
  narration: string,
  voiceCue: string | undefined,
  index: number,
  totalItems: number,
  audioDurationSeconds: number,
  fps: number = 30,
): number {
  const cue = extractCue(voiceCue);
  const words = narration.split(/\s+/).filter(Boolean);
  const totalFrames = Math.round(audioDurationSeconds * fps);
  // Only use first 70% of scene for reveals, leave 30% buffer to read
  const usableFrames = Math.round(totalFrames * 0.70);
  
  if (cue && words.length > 0) {
    const lowerNarration = narration.toLowerCase();
    const lowerCue = cue.toLowerCase();
    const pos = lowerNarration.indexOf(lowerCue);
    if (pos >= 0) {
      const prefix = narration.slice(0, pos);
      const wordIndex = prefix.split(/\s+/).filter(Boolean).length;
      return Math.max(4, Math.round((wordIndex / words.length) * usableFrames));
    }
  }
  
  // Fallback: distribute evenly within usable frames
  const staggerFrames = Math.round(usableFrames / (totalItems + 1));
  return Math.max(4, staggerFrames * (index + 1));
}

export function revealIndex(itemId: string, order?: string[]): number {
  if (!order) return 0;
  const i = order.indexOf(itemId);
  return i < 0 ? 0 : i;
}
