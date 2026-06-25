import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Palette, Variant } from "../theme";

export const Background: React.FC<{
  palette: Palette;
  variant: Variant;
  image?: string;
  position?: string;
}> = ({ palette, variant, image, position }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const p = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
  // Scale FROM outside (1.16) TO normal (1.0) — thu nhỏ dần vào trong
  const scale = 1.16 - p * 0.1;
  const pans: Record<number, { x: number; y: number }> = {
    0: { x: -p * 14, y: -p * 8 },
    1: { x: p * 14, y: -p * 6 },
    2: { x: -p * 10, y: p * 12 },
    3: { x: p * 8, y: p * 10 },
  };
  const pan = pans[variant.kenBurns] ?? pans[0];

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      {image ? (
        <Img
          src={image}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position ?? "center",
            transform: "scale(" + scale + ") translate(" + pan.x + "px, " + pan.y + "px)",
            filter: "grayscale(0.7) contrast(1.08) brightness(0.62)",
          }}
        />
      ) : (
        <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 0%, " + palette.glow + ", transparent 60%), " + palette.bg }} />
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,12,14,0.52) 0%, rgba(10,12,14,0.40) 45%, rgba(10,12,14,0.54) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 12%, " + palette.glow + ", transparent 70%)" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 240px 60px rgba(0,0,0,0.7)" }} />
    </AbsoluteFill>
  );
};
