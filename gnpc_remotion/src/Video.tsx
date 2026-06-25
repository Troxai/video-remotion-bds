import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import type { SegmentType, VideoScript } from "./types";
import { getPalette, getVariant } from "./theme";
import { buildTimeline } from "./lib/timing";
import { Background } from "./components/Background";
import { resolveScene } from "./variants";

const isUrl = (s?: string) => !!s && /^https?:\/\//.test(s);
const resolveSrc = (s?: string) => (s ? (isUrl(s) ? s : staticFile(s)) : undefined);

// Ducking: music at 0.18 when idle, 0.06 during voice (every scene has voice → constant ducked)
const BG_VOLUME = 0.06;

export const GocNhinVideo: React.FC<{
  script: VideoScript;
  variants?: Partial<Record<SegmentType, string>>;
}> = ({ script, variants }) => {
  const palette = getPalette(script.title, script.angle);
  const variant = getVariant(script.title);
  const fps = 30;
  const timeline = buildTimeline(script.segments, fps);
  const totalFrames = timeline.reduce((a, t) => a + t.durationInFrames, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg }}>
      {/* Background music — ducked low during voice narration */}
      <Sequence from={0} durationInFrames={totalFrames}>
        <Audio src={staticFile("audio/bg-music.mp3")} volume={BG_VOLUME} loop />
      </Sequence>

      {script.segments.map((seg, i) => {
        const Scene = resolveScene(seg.type, variants?.[seg.type]);
        const t = timeline[i];
        if (!Scene || !t) return null;

        const bgImage = seg.type === "cta"
          ? staticFile("media/bg-gndc.jpg")
          : resolveSrc(seg.backgroundImage);

        return (
          <Sequence key={i} from={t.from} durationInFrames={t.durationInFrames}>
            <Background palette={palette} variant={variant} image={bgImage} position={seg.backgroundPosition} />
            <Scene segment={seg} script={script} palette={palette} variant={variant} />
            {seg.audioSrc ? <Audio src={resolveSrc(seg.audioSrc) as string} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
