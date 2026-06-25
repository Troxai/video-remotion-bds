import React from "react";
import type { Palette } from "../theme";
import { display, sans } from "../fonts";

export const Brand: React.FC<{ palette: Palette; size?: "sm" | "lg" }> = ({
  palette,
  size = "sm",
}) => {
  if (size === "lg") {
    return (
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: sans,
            fontSize: 20,
            letterSpacing: 8,
            color: palette.textMuted,
            textTransform: "uppercase",
          }}
        >
          Phân tích chuyên sâu
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: 4,
            color: palette.textHi,
            textTransform: "uppercase",
            marginTop: 6,
          }}
        >
          Góc Nhìn Đa Chiều
        </div>
        <div
          style={{
            fontFamily: sans,
            fontSize: 18,
            letterSpacing: 6,
            color: palette.accent,
            textTransform: "uppercase",
            marginTop: 8,
          }}
        >
          Bất động sản · Vĩ mô
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: 7,
          background: `linear-gradient(135deg, ${palette.accent}, #f3e7d3)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: display,
          fontWeight: 800,
          color: "#0a0c0e",
          fontSize: 17,
        }}
      >
        G
      </div>
      <span
        style={{
          fontFamily: display,
          fontStyle: "italic",
          fontSize: 19,
          color: palette.text,
          letterSpacing: 1,
        }}
      >
        Góc Nhìn Đa Chiều
      </span>
    </div>
  );
};
