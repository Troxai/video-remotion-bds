import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { KeyStat } from "../components/KeyStat";
import { toneColor } from "../theme";
import { splitComparison } from "../lib/parse";
import { display, sans } from "../fonts";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 1 — HOOK
   Data: comparison (A↔B), big_number (con số), popup (cảnh báo). */

const useHook = (segment: SceneProps["segment"]) => {
  const items = segment.visualDsl.items;
  const cmp = items.find((i) => i.primitive === "comparison");
  const big = items.find((i) => i.primitive === "big_number");
  const popup = items.find((i) => i.primitive === "popup");
  const pair = cmp ? splitComparison(cmp.label) : null;
  return {
    left: pair ? pair[0] : "CƠ HỘI",
    right: pair ? pair[1] : "THÁCH THỨC",
    number: segment.keyNumber ?? big?.value ?? "",
    label: segment.keyLabel ?? big?.label ?? "",
    popup,
  };
};

// H2 — MONO IMPACT: 1 con số khổng lồ giữa màn, cực tối giản
export const HookMono: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const h = useHook(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.hook} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Reveal delay={6} variant="fade">
          <KeyStat palette={palette} number={h.number} label={h.label} size={250} serif />
        </Reveal>
        <Reveal delay={16} variant={variant.revealStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: display, fontSize: 40, fontWeight: 700 }}>
            <span style={{ color: palette.accent }}>{h.left}</span>
            <span style={{ color: palette.textMuted, fontSize: 28 }}>↔</span>
            <span style={{ color: palette.critical }}>{h.right}</span>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};

// H3 — TICKER: con số canh trái + thanh "đối đầu" ngang
export const HookTicker: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const h = useHook(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.hook} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 50 }}>
        <Reveal delay={6} variant="slide">
          <KeyStat palette={palette} number={h.number} label={h.label} size={190} align="left" />
        </Reveal>
        <Reveal delay={16} variant={variant.revealStyle}>
          <div style={{ display: "flex", alignItems: "stretch", borderRadius: 16, overflow: "hidden", border: `1px solid ${palette.border}` }}>
            <div style={{ flex: 1, padding: "26px 30px", background: palette.accentSoft }}>
              <div style={{ fontFamily: sans, fontSize: 16, letterSpacing: 3, color: palette.textMuted, textTransform: "uppercase" }}>Cơ hội</div>
              <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.accent }}>{h.left}</div>
            </div>
            <div style={{ flex: 1, padding: "26px 30px", background: "rgba(248,113,113,0.08)", textAlign: "right" }}>
              <div style={{ fontFamily: sans, fontSize: 16, letterSpacing: 3, color: palette.textMuted, textTransform: "uppercase" }}>Thách thức</div>
              <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.critical }}>{h.right}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};

// H4 — DIAGONAL SPLIT: chia chéo, số ở giao điểm
export const HookDiagonal: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const h = useHook(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.hook} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", height: 620 }}>
        <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)", background: palette.accentSoft }} />
        <AbsoluteFill style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)", background: "rgba(248,113,113,0.07)" }} />
        <div style={{ position: "absolute", top: 40, left: 20, fontFamily: display, fontSize: 44, fontWeight: 800, color: palette.accent }}>{h.left}</div>
        <div style={{ position: "absolute", bottom: 40, right: 20, fontFamily: display, fontSize: 44, fontWeight: 800, color: palette.critical }}>{h.right}</div>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Reveal delay={10} variant="fade">
            <div style={{ background: palette.surface, border: `1px solid ${palette.accent}55`, borderRadius: 20, padding: "26px 40px", textAlign: "center", boxShadow: `0 0 80px ${palette.glow}` }}>
              <KeyStat palette={palette} number={h.number} label={h.label} size={120} />
            </div>
          </Reveal>
        </AbsoluteFill>
      </div>
    </SceneShell>
  );
};

// H5 — STAT STACK: số lớn + 2 chip + popup
export const HookStack: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const h = useHook(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.hook} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        <Reveal delay={6} variant="rise"><KeyStat palette={palette} number={h.number} label={h.label} size={200} /></Reveal>
        <div style={{ display: "flex", gap: 18, justifyContent: "center" }}>
          <Reveal delay={14} variant={variant.revealStyle}>
            <GlassCard palette={palette} accentEdge={palette.accent} style={{ padding: "20px 30px" }}>
              <span style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: palette.accent }}>{h.left}</span>
            </GlassCard>
          </Reveal>
          <Reveal delay={18} variant={variant.revealStyle}>
            <GlassCard palette={palette} accentEdge={palette.critical} style={{ padding: "20px 30px" }}>
              <span style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: palette.critical }}>{h.right}</span>
            </GlassCard>
          </Reveal>
        </div>
        {h.popup ? (
          <Reveal delay={24} variant="fade" style={{ textAlign: "center" }}>
            <span style={{ fontFamily: sans, fontSize: 24, color: toneColor(h.popup.tone, palette), border: `1px solid ${toneColor(h.popup.tone, palette)}40`, borderRadius: 999, padding: "12px 28px" }}>⚠ {h.popup.label}{h.popup.value ? ` · ${h.popup.value}` : ""}</span>
          </Reveal>
        ) : null}
      </div>
    </SceneShell>
  );
};

// H6 — RING: số trong vòng phát sáng, 2 nhãn 2 bên
export const HookRing: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const h = useHook(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.hook} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <Reveal delay={12} variant="slide"><div style={{ fontFamily: display, fontSize: 40, fontWeight: 800, color: palette.accent, width: 200, textAlign: "right" }}>{h.left}</div></Reveal>
        <Reveal delay={6} variant="fade">
          <div style={{ width: 360, height: 360, borderRadius: "50%", border: `2px solid ${palette.accent}66`, display: "flex", alignItems: "center", justifyContent: "center", background: `radial-gradient(circle, ${palette.accentSoft}, transparent 70%)`, boxShadow: `0 0 90px ${palette.glow}` }}>
            <KeyStat palette={palette} number={h.number} label={h.label} size={96} serif />
          </div>
        </Reveal>
        <Reveal delay={16} variant="slide"><div style={{ fontFamily: display, fontSize: 40, fontWeight: 800, color: palette.critical, width: 200 }}>{h.right}</div></Reveal>
      </div>
    </SceneShell>
  );
};
