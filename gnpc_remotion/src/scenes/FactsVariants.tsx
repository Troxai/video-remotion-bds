import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { parseNumber } from "../lib/parse";
import { display, sans } from "../fonts";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 3 — FACTS
   Data: items có value số cùng đơn vị để so sánh. */

const useFacts = (segment: SceneProps["segment"]) => {
  const items = segment.visualDsl.items.filter((i) => parseNumber(i.value) !== null).slice(0, 4);
  const values = items.map((i) => parseNumber(i.value) ?? 0);
  const max = Math.max(...values, 1);
  return { items, values, max };
};

// F2 — HORIZONTAL BARS (hợp label dài)
export const FactsHBars: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { items, values, max } = useFacts(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      {segment.keyLabel ? <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.textHi, marginBottom: 28 }}>{segment.keyLabel}</div> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        {items.map((it, i) => {
          const isMax = values[i] === max;
          const grow = spring({ frame: frame - (8 + i * 5), fps, config: { damping: 200 } });
          const w = (values[i] / max) * 100 * grow;
          return (
            <Reveal key={it.id} delay={6 + i * 5} variant="slide">
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 230, fontFamily: sans, fontSize: 22, color: palette.textHi, fontWeight: 600, textAlign: "right" }}>{it.label}</div>
                <div style={{ flex: 1, height: 46, background: "rgba(255,255,255,0.04)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ width: `${w}%`, height: "100%", background: isMax ? `linear-gradient(90deg, ${palette.accent}, ${palette.accentSoft})` : "rgba(255,255,255,0.18)", borderRight: `2px solid ${isMax ? palette.accent : palette.border}` }} />
                </div>
                <div style={{ width: 150, fontFamily: display, fontSize: isMax ? 34 : 28, fontWeight: 800, color: isMax ? palette.accent : palette.text }}>{it.value}</div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// F3 — LOLLIPOP (đường mảnh + chấm)
export const FactsLollipop: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { items, values, max } = useFacts(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40, marginTop: 20 }}>
        {items.map((it, i) => {
          const isMax = values[i] === max;
          const w = (values[i] / max) * 100;
          return (
            <Reveal key={it.id} delay={8 + i * 6} variant="slide">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontFamily: sans, fontSize: 22, color: palette.textHi, fontWeight: 600 }}>{it.label}</span>
                  <span style={{ fontFamily: display, fontSize: 30, fontWeight: 800, color: isMax ? palette.accent : palette.text }}>{it.value}</span>
                </div>
                <div style={{ position: "relative", height: 4, background: palette.border, borderRadius: 2 }}>
                  <div style={{ position: "absolute", left: 0, top: 0, height: 4, width: `${w}%`, background: isMax ? palette.accent : "rgba(255,255,255,0.3)", borderRadius: 2 }} />
                  <div style={{ position: "absolute", left: `calc(${w}% - 9px)`, top: -7, width: 18, height: 18, borderRadius: "50%", background: isMax ? palette.accent : palette.text, boxShadow: isMax ? `0 0 20px ${palette.accent}` : "none" }} />
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// F4 — RANKING (xếp hạng có thanh nền sau chữ)
export const FactsRanking: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { items, values, max } = useFacts(segment);
  const order = [...items].sort((a, b) => (parseNumber(b.value) ?? 0) - (parseNumber(a.value) ?? 0));
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {order.map((it, i) => {
          const v = parseNumber(it.value) ?? 0;
          const w = (v / max) * 100;
          const top = i === 0;
          return (
            <Reveal key={it.id} delay={8 + i * 6} variant={variant.revealStyle}>
              <div style={{ position: "relative", height: 78, borderRadius: 14, overflow: "hidden", border: `1px solid ${top ? palette.accent + "55" : palette.border}` }}>
                <div style={{ position: "absolute", inset: 0, width: `${w}%`, background: top ? palette.accentSoft : "rgba(255,255,255,0.04)" }} />
                <div style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", padding: "0 26px", gap: 20 }}>
                  <span style={{ fontFamily: display, fontStyle: "italic", fontSize: 34, fontWeight: 800, color: top ? palette.accent : palette.textMuted }}>{i + 1}</span>
                  <span style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: palette.textHi, flex: 1 }}>{it.label}</span>
                  <span style={{ fontFamily: display, fontSize: 32, fontWeight: 800, color: top ? palette.accent : palette.text }}>{it.value}</span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// F5 — HERO + MINI BARS (1 số lớn + các cột nhỏ)
export const FactsHero: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { items, values, max } = useFacts(segment);
  const heroIdx = values.indexOf(max);
  const hero = items[heroIdx];
  const others = items.filter((_, i) => i !== heroIdx);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
        <Reveal delay={6} variant="fade" style={{ flex: "0 0 46%" }}>
          <div>
            <div style={{ fontFamily: sans, fontSize: 18, letterSpacing: 4, color: palette.textMuted, textTransform: "uppercase" }}>{hero?.label}</div>
            <div style={{ fontFamily: display, fontSize: 110, fontWeight: 800, color: palette.accent, lineHeight: 1, textShadow: `0 0 50px ${palette.glow}` }}>{hero?.value}</div>
          </div>
        </Reveal>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
          {others.map((it, i) => {
            const v = parseNumber(it.value) ?? 0;
            const w = (v / max) * 100;
            return (
              <Reveal key={it.id} delay={14 + i * 6} variant="slide">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: sans, fontSize: 18, color: palette.text, marginBottom: 6 }}>
                    <span>{it.label}</span><span style={{ color: palette.accent, fontWeight: 700 }}>{it.value}</span>
                  </div>
                  <div style={{ height: 12, background: "rgba(255,255,255,0.05)", borderRadius: 6 }}>
                    <div style={{ width: `${w}%`, height: "100%", background: "rgba(255,255,255,0.25)", borderRadius: 6 }} />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

// F6 — BUBBLE (vòng tròn theo tỷ lệ)
export const FactsBubble: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { items, values, max } = useFacts(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-around", height: 480 }}>
        {items.map((it, i) => {
          const isMax = values[i] === max;
          const d = 120 + (values[i] / max) * 200;
          return (
            <Reveal key={it.id} delay={8 + i * 6} variant="fade">
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <div style={{ width: d, height: d, borderRadius: "50%", background: isMax ? `radial-gradient(circle at 40% 35%, ${palette.accent}, ${palette.accentSoft})` : "rgba(255,255,255,0.08)", border: `1px solid ${isMax ? palette.accent : palette.border}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isMax ? `0 0 60px ${palette.glow}` : "none" }}>
                  <span style={{ fontFamily: display, fontSize: 30, fontWeight: 800, color: isMax ? "#0a0c0e" : palette.textHi }}>{it.value}</span>
                </div>
                <span style={{ fontFamily: sans, fontSize: 20, color: palette.textHi, fontWeight: 600 }}>{it.label}</span>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
