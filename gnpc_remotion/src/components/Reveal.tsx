import React, { useRef } from "react";
import { Audio, spring, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import type { Variant } from "../theme";

// Xuất hiện item theo kiểu của biến thể video, kèm sound effect khi bắt đầu.
export const Reveal: React.FC<{
  delay?: number;
  variant?: Variant["revealStyle"];
  children: React.ReactNode;
  style?: React.CSSProperties;
  sfx?: boolean; // play sound effect on reveal
}> = ({ delay = 0, variant = "rise", children, style, sfx = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const playedRef = useRef(false);

  const t = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, stiffness: 120, mass: 0.7 },
  });

  // Trigger SFX exactly at reveal frame
  const shouldPlay = sfx && frame >= delay && !playedRef.current;
  if (shouldPlay) playedRef.current = true;

  let transform = "";
  if (variant === "rise") transform = "translateY(" + ((1 - t) * 28) + "px)";
  else if (variant === "slide") transform = "translateX(" + ((1 - t) * -32) + "px)";
  else transform = "scale(" + (0.96 + t * 0.04) + ")";

  return (
    <>
      {shouldPlay ? (
        <Audio src={staticFile("audio/sound-effects.mp3")} volume={0.3} />
      ) : null}
      <div style={{ opacity: t, transform, ...style }}>{children}</div>
    </>
  );
};
