import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";
import type { VisualItem } from "../types";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 6 — RISK (được/mất, rủi ro) */

const useRisk = (segment: SceneProps["segment"]) => {
  const items = segment.visualDsl.items;
  let pos = items.filter((i) => i.tone === "positive");
  let neg = items.filter((i) => i.tone === "critical" || i.tone === "warning");
  if (pos.length === 0 && neg.length === 0) {
    const h = Math.ceil(items.length / 2);
    pos = items.slice(0, h);
    neg = items.slice(h);
  }
  return { pos, neg };
};

// R2 — SCALE (cán cân được/mất)
export const RiskScale: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { pos, neg } = useRisk(segment);
  const Side: React.FC<{ list: VisualItem[]; color: string; title: string; sym: string; dy: number; delay: number }> = ({ list, color, title, sym, dy, delay }) => (
    <Reveal delay={delay} variant="fade" style={{ flex: 1 }}>
      <div style={{ transform: `translateY(${dy}px)` }}>
        <div style={{ textAlign: "center", marginBottom: 14, fontFamily: sans, fontSize: 20, letterSpacing: 3, color, textTransform: "uppercase", fontWeight: 700 }}>{title}</div>
        <GlassCard palette={palette} borderColor={`${color}40`} style={{ padding: "26px 24px" }}>
          {list.map((it) => (
            <div key={it.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 14 }}>
              <span style={{ color, fontSize: 22, fontWeight: 800 }}>{sym}</span>
              <span style={{ fontFamily: display, fontSize: 24, color: palette.textHi }}>{it.label}</span>
            </div>
          ))}
        </GlassCard>
      </div>
    </Reveal>
  );
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", top: -10, left: "50%", width: 2, height: 60, background: palette.border, transform: "translateX(-50%)" }} />
        <div style={{ display: "flex", gap: 40, alignItems: "flex-start", marginTop: 50 }}>
          <Side list={pos} color={palette.positive} title="Được" sym="✓" dy={20} delay={8} />
          <Side list={neg} color={palette.critical} title="Mất" sym="✕" dy={-20} delay={14} />
        </div>
      </div>
    </SceneShell>
  );
};

// R3 — LEDGER (bảng 2 cột kiểu sổ cái)
export const RiskLedger: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { pos, neg } = useRisk(segment);
  const rows = Math.max(pos.length, neg.length);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <GlassCard palette={palette} style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", borderBottom: `1px solid ${palette.border}` }}>
          <div style={{ flex: 1, padding: "18px 26px", color: palette.positive, fontFamily: sans, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, fontSize: 19 }}>✓ Lợi thế</div>
          <div style={{ width: 1, background: palette.border }} />
          <div style={{ flex: 1, padding: "18px 26px", color: palette.critical, fontFamily: sans, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, fontSize: 19 }}>✕ Rủi ro</div>
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <Reveal key={i} delay={8 + i * 6} variant="fade">
            <div style={{ display: "flex", borderBottom: i < rows - 1 ? `1px solid ${palette.border}` : "none" }}>
              <div style={{ flex: 1, padding: "22px 26px", fontFamily: display, fontSize: 25, color: palette.textHi }}>{pos[i]?.label ?? ""}{pos[i]?.value ? <span style={{ color: palette.positive, fontSize: 18, marginLeft: 8 }}>{pos[i]?.value}</span> : null}</div>
              <div style={{ width: 1, background: palette.border }} />
              <div style={{ flex: 1, padding: "22px 26px", fontFamily: display, fontSize: 25, color: palette.textHi }}>{neg[i]?.label ?? ""}{neg[i]?.value ? <span style={{ color: palette.critical, fontSize: 18, marginLeft: 8 }}>{neg[i]?.value}</span> : null}</div>
            </div>
          </Reveal>
        ))}
      </GlassCard>
    </SceneShell>
  );
};

// R4 — WARNING FIRST (rủi ro nhấn mạnh, lợi thế nhỏ phía trên)
export const RiskWarningFirst: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { pos, neg } = useRisk(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Reveal delay={6} variant="fade">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {pos.map((it) => (
              <span key={it.id} style={{ fontFamily: sans, fontSize: 19, color: palette.positive, border: `1px solid ${palette.positive}40`, borderRadius: 999, padding: "8px 20px" }}>✓ {it.label}</span>
            ))}
          </div>
        </Reveal>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {neg.map((it, i) => (
            <Reveal key={it.id} delay={12 + i * 6} variant="slide">
              <GlassCard palette={palette} borderColor={`${palette.critical}40`} accentEdge={palette.critical} style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 18 }}>
                <span style={{ color: palette.critical, fontSize: 30 }}>⚠</span>
                <div>
                  <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                  {it.value ? <div style={{ fontFamily: sans, fontSize: 19, color: palette.critical }}>{it.value}</div> : null}
                </div>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

// R5 — QUADRANT (4 ô)
export const RiskQuadrant: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items.slice(0, 4);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {items.map((it, i) => {
          const good = it.tone === "positive";
          const color = good ? palette.positive : palette.critical;
          return (
            <Reveal key={it.id} delay={8 + i * 5} variant={variant.revealStyle}>
              <GlassCard palette={palette} borderColor={`${color}40`} style={{ padding: "28px 26px", minHeight: 180, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ color, fontSize: 26, fontWeight: 800 }}>{good ? "✓" : "✕"}</span>
                <div>
                  <div style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                  {it.value ? <div style={{ fontFamily: sans, fontSize: 18, color }}>{it.value}</div> : null}
                </div>
              </GlassCard>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// R6 — METER (thanh "an toàn ↔ rủi ro")
export const RiskMeter: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const { pos, neg } = useRisk(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <Reveal delay={6} variant="fade">
          <div style={{ height: 22, borderRadius: 11, background: `linear-gradient(90deg, ${palette.positive}, ${palette.warning}, ${palette.critical})`, position: "relative" }}>
            <div style={{ position: "absolute", left: "62%", top: -8, width: 4, height: 38, background: palette.textHi, borderRadius: 2 }} />
          </div>
        </Reveal>
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: palette.positive, fontFamily: sans, fontSize: 18, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Được</div>
            {pos.map((it, i) => <Reveal key={it.id} delay={12 + i * 5} variant="slide"><div style={{ fontFamily: display, fontSize: 25, color: palette.textHi, marginBottom: 10 }}>✓ {it.label}</div></Reveal>)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: palette.critical, fontFamily: sans, fontSize: 18, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Mất</div>
            {neg.map((it, i) => <Reveal key={it.id} delay={14 + i * 5} variant="slide"><div style={{ fontFamily: display, fontSize: 25, color: palette.textHi, marginBottom: 10 }}>✕ {it.label}</div></Reveal>)}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
