import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { KeyStat } from "../components/KeyStat";
import { hasPercent, parsePercent } from "../lib/parse";
import { display, sans } from "../fonts";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 5 — IMPACT
   Mỗi biến thể tự xử: nếu có % thì dùng %, không thì dùng keyNumber. */

const useImpact = (segment: SceneProps["segment"]) => {
  const items = segment.visualDsl.items;
  const hero = items.find((i) => hasPercent(i.value)) ?? items[0];
  const pct = parsePercent(hero?.value);
  const number = hero?.value ?? segment.keyNumber ?? "";
  const label = hero?.label ?? segment.keyLabel ?? "";
  return { items, hero, pct, number, label };
};

// I2 — HERO NUMBER (số ngập màn, vòng đồng tâm)
export const ImpactHero: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { number, label } = useImpact(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion="">
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.06 }}>
          {[560, 420, 280, 150].map((d) => <div key={d} style={{ position: "absolute", width: d, height: d, borderRadius: "50%", border: `1px solid ${palette.textHi}` }} />)}
        </div>
        <Reveal delay={6} variant="fade"><KeyStat palette={palette} number={number} label={label} size={250} serif /></Reveal>
        <Reveal delay={16} variant={variant.revealStyle}><div style={{ fontFamily: sans, fontSize: 30, color: palette.text, textAlign: "center", maxWidth: 780, fontWeight: 300, lineHeight: 1.4 }}>{segment.visualDsl.conclusion}</div></Reveal>
      </div>
    </SceneShell>
  );
};

// I3 — GAUGE (nửa vòng cung)
export const ImpactGauge: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pct, number, label } = useImpact(segment);
  const p = pct ?? 66;
  const grow = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const R = 200;
  const half = Math.PI * R;
  const dash = (p / 100) * half * grow;
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Reveal delay={6} variant="fade">
          <div style={{ position: "relative", width: 460, height: 260 }}>
            <svg width="460" height="260" viewBox="0 0 460 260">
              <path d="M 30 240 A 200 200 0 0 1 430 240" fill="none" stroke={palette.border} strokeWidth="26" strokeLinecap="round" />
              <path d="M 30 240 A 200 200 0 0 1 430 240" fill="none" stroke={palette.accent} strokeWidth="26" strokeLinecap="round" strokeDasharray={`${dash} ${half}`} style={{ filter: `drop-shadow(0 0 16px ${palette.glow})` }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, top: 70, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily: display, fontSize: 88, fontWeight: 800, color: palette.accent }}>{number}</div>
              <div style={{ fontFamily: sans, fontSize: 20, color: palette.textMuted, textTransform: "uppercase", letterSpacing: 3 }}>{label}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};

// I4 — STAT + CHIPS (số lớn trái + chip phụ phải)
export const ImpactChips: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { items, hero, number, label } = useImpact(segment);
  const others = items.filter((i) => i.id !== hero?.id).slice(0, 3);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
        <Reveal delay={6} variant="fade" style={{ flex: "0 0 50%" }}>
          <div>
            <div style={{ fontFamily: sans, fontSize: 20, letterSpacing: 4, color: palette.textMuted, textTransform: "uppercase" }}>{label}</div>
            <div style={{ fontFamily: display, fontSize: 130, fontWeight: 800, color: palette.accent, lineHeight: 1, textShadow: `0 0 50px ${palette.glow}` }}>{number}</div>
          </div>
        </Reveal>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          {others.length ? others.map((o, i) => (
            <Reveal key={o.id} delay={14 + i * 5} variant="slide">
              <GlassCard palette={palette} style={{ padding: "20px 26px" }}>
                <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{o.value ?? "—"}</div>
                <div style={{ fontFamily: sans, fontSize: 17, color: palette.textMuted }}>{o.label}</div>
              </GlassCard>
            </Reveal>
          )) : (
            <Reveal delay={14} variant="slide"><div style={{ fontFamily: sans, fontSize: 28, color: palette.text, fontWeight: 300, lineHeight: 1.4 }}>{segment.visualDsl.conclusion}</div></Reveal>
          )}
        </div>
      </div>
    </SceneShell>
  );
};

// I5 — QUOTE BAR (nhận định lớn + thanh accent dọc)
export const ImpactQuote: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { number, label } = useImpact(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion="">
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <div style={{ width: 6, alignSelf: "stretch", background: `linear-gradient(180deg, ${palette.accent}, transparent)`, borderRadius: 4 }} />
        <div>
          <Reveal delay={6} variant="fade"><div style={{ fontFamily: display, fontSize: 96, fontWeight: 800, color: palette.accent, lineHeight: 1, textShadow: `0 0 50px ${palette.glow}` }}>{number}</div></Reveal>
          <Reveal delay={12} variant="slide"><div style={{ fontFamily: sans, fontSize: 18, letterSpacing: 4, color: palette.textMuted, textTransform: "uppercase", marginTop: 8 }}>{label}</div></Reveal>
          <Reveal delay={18} variant={variant.revealStyle}><div style={{ fontFamily: display, fontSize: 44, fontWeight: 600, color: palette.textHi, marginTop: 24, lineHeight: 1.2, maxWidth: 700 }}>{segment.visualDsl.conclusion}</div></Reveal>
        </div>
      </div>
    </SceneShell>
  );
};

// I6 — RADIAL BIG (donut lớn, fallback statement nếu không %)
export const ImpactRadial: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pct, number, label } = useImpact(segment);
  if (pct === null) return <ImpactHero segment={segment} script={undefined as never} palette={palette} variant={variant} />;
  const R = 180;
  const C = 2 * Math.PI * R;
  const grow = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const dash = (pct / 100) * C * grow;
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Reveal delay={6} variant="fade">
          <div style={{ position: "relative", width: 420, height: 420 }}>
            <svg width="420" height="420" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="210" cy="210" r={R} stroke={palette.border} strokeWidth="28" fill="none" />
              <circle cx="210" cy="210" r={R} stroke={palette.accent} strokeWidth="28" fill="none" strokeLinecap="round" strokeDasharray={`${dash} ${C}`} style={{ filter: `drop-shadow(0 0 18px ${palette.glow})` }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: display, fontSize: 110, fontWeight: 800, color: palette.accent }}>{number}</div>
              <div style={{ fontFamily: sans, fontSize: 22, color: palette.textMuted, textTransform: "uppercase", letterSpacing: 3 }}>{label}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};
