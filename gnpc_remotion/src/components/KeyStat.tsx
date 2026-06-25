import React from "react";
import type { Palette } from "../theme";
import { display, serifAlt, sans } from "../fonts";

// Con số/từ khóa CỰC LỚN — neo thị giác mute-first.
export const KeyStat: React.FC<{
  palette: Palette;
  number: string;
  label?: string;
  size?: number;
  serif?: boolean;
  align?: "center" | "left";
}> = ({ palette, number, label, size = 150, serif = false, align = "center" }) => {
  return (
    <div style={{ textAlign: align }}>
      {label ? (
        <div
          style={{
            fontFamily: sans,
            fontSize: 22,
            letterSpacing: 6,
            color: palette.textMuted,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: serif ? serifAlt : display,
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1,
          color: palette.accent,
          letterSpacing: -1,
          textShadow: `0 0 60px ${palette.glow}`,
        }}
      >
        {number}
      </div>
    </div>
  );
};
