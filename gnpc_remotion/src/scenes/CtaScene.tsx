import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { Brand } from "../components/Brand";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";

// layout="checklist": brand lớn + LIKE/FOLLOW/SHARE + nút Follow accent.
export const CtaScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items.slice(0, 3);
  const fallback = ["THÍCH", "THEO DÕI", "CHIA SẺ"];

  return (
    <AbsoluteFill style={{ padding: "120px 72px 96px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <Reveal delay={4} variant="fade">
        <Brand palette={palette} size="lg" />
      </Reveal>

      <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 640, width: "100%", margin: "0 auto" }}>
        {items.map((it, i) => (
          <Reveal key={it.id} delay={10 + i * 6} variant={variant.revealStyle}>
            <GlassCard palette={palette} style={{ padding: "24px 32px", display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: palette.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", color: palette.accent, fontSize: 22 }}>✓</div>
              <span style={{ fontFamily: sans, fontSize: 30, letterSpacing: 4, color: palette.textHi, textTransform: "uppercase", fontWeight: 600 }}>
                {(it.label === "Like" || it.label === "LIKE") ? "THÍCH" : (it.label === "Follow" || it.label === "FOLLOW") ? "THEO DÕI" : (it.label === "Share" || it.label === "SHARE") ? "CHIA SẺ" : (it.label || fallback[i])}
              </span>
            </GlassCard>
          </Reveal>
        ))}

        <Reveal delay={30} variant={variant.revealStyle}>
          <div
            style={{
              marginTop: 12,
              width: "100%",
              padding: "26px 0",
              borderRadius: 18,
              background: `linear-gradient(135deg, ${palette.accent}, #f3e7d3)`,
              color: "#0a0c0e",
              fontFamily: sans,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 4,
              textTransform: "uppercase",
              textAlign: "center",
              boxShadow: `0 16px 50px ${palette.glow}`,
            }}
          >
            Đăng ký theo dõi
          </div>
        </Reveal>
      </div>

      <Reveal delay={20} variant="fade">
        <div style={{ fontFamily: sans, fontSize: 24, color: palette.textMuted, textAlign: "center", fontWeight: 300 }}>
          {segment.visualDsl.conclusion || "Theo dõi để không bỏ lỡ các phân tích bất động sản tiếp theo."}
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
