import React from "react";
import type { Palette } from "../theme";

export const GlassCard: React.FC<{
  palette: Palette;
  style?: React.CSSProperties;
  borderColor?: string;
  children?: React.ReactNode;
  accentEdge?: string; // vạch accent dọc bên trái
}> = ({ palette, style, borderColor, children, accentEdge }) => {
  return (
    <div
      style={{
        position: "relative",
        background: palette.surface,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        border: `1px solid ${borderColor ?? palette.border}`,
        borderRadius: 22,
        overflow: "hidden",
        ...style,
      }}
    >
      {accentEdge ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            background: `linear-gradient(180deg, ${accentEdge}, transparent)`,
          }}
        />
      ) : null}
      {children}
    </div>
  );
};
