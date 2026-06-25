import React from "react";
import { AbsoluteFill } from "remotion";
import type { Palette, Variant } from "../theme";
import { Brand } from "./Brand";
import { GlassCard } from "./GlassCard";
import { Reveal } from "./Reveal";
import { sans } from "../fonts";

// Khung chung cho mọi scene: header (kicker + brand) trên, nội dung giữa,
// banner kết luận (mute-first takeaway) dưới đáy.
export const SceneShell: React.FC<{
  palette: Palette;
  variant: Variant;
  kicker: string;
  conclusion?: string;
  children: React.ReactNode;
}> = ({ palette, variant, kicker, conclusion, children }) => {
  return (
    <AbsoluteFill
      style={{
        padding: "96px 72px 84px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
      <Reveal delay={2} variant="fade">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${palette.border}`,
            paddingBottom: 22,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 30, height: 3, background: palette.accent }} />
            <span
              style={{
                fontFamily: sans,
                fontSize: 19,
                letterSpacing: 5,
                color: palette.textMuted,
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              {kicker}
            </span>
          </div>
          <Brand palette={palette} />
        </div>
      </Reveal>

      {/* Nội dung scene */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {children}
      </div>

      {/* Banner kết luận mute-first */}
      {conclusion ? (
        <Reveal delay={16} variant={variant.revealStyle}>
          <GlassCard
            palette={palette}
            borderColor={palette.accentSoft}
            style={{ padding: "26px 30px", background: "rgba(26,22,17,0.6)" }}
          >
            <div
              style={{
                fontFamily: sans,
                fontSize: 30,
                lineHeight: 1.4,
                color: palette.textHi,
                fontWeight: 300,
                textAlign: "center",
              }}
            >
              {conclusion}
            </div>
          </GlassCard>
        </Reveal>
      ) : (
        <div />
      )}
    </AbsoluteFill>
  );
};
