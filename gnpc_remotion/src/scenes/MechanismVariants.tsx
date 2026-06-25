import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 4 — MECHANISM (quy trình/các bước) */

const steps = (segment: SceneProps["segment"]) => segment.visualDsl.items.slice(0, 4);

// M2 — CHEVRON FLOW (mũi tên ngang)
export const MechChevron: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = steps(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      {segment.keyLabel ? <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.textHi, marginBottom: 30 }}>{segment.keyLabel}</div> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((it, i) => {
          const active = i === 0;
          return (
            <Reveal key={it.id} delay={8 + i * 6} variant="slide">
              <div style={{ position: "relative", padding: "24px 30px 24px 40px", background: active ? palette.accentSoft : "rgba(255,255,255,0.04)", border: `1px solid ${active ? palette.accent + "55" : palette.border}`, clipPath: "polygon(0 0, calc(100% - 28px) 0, 100% 50%, calc(100% - 28px) 100%, 0 100%, 28px 50%)", opacity: active ? 1 : 0.6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <span style={{ fontFamily: display, fontStyle: "italic", fontSize: 30, fontWeight: 800, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: palette.textHi }}>{it.label}</span>
                  {it.value ? <span style={{ marginLeft: "auto", fontFamily: sans, fontSize: 20, color: palette.accent }}>{it.value}</span> : null}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// M3 — NUMBERED PATH (số lớn nối đường ngang)
export const MechPath: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = steps(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", top: 46, left: "8%", right: "8%", height: 2, background: palette.border }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {items.map((it, i) => (
            <Reveal key={it.id} delay={8 + i * 6} variant="fade" style={{ flex: 1, textAlign: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ width: 92, height: 92, borderRadius: "50%", background: i === 0 ? palette.accent : palette.surface, border: `1px solid ${i === 0 ? palette.accent : palette.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontSize: 38, fontWeight: 800, color: i === 0 ? "#0a0c0e" : palette.text, boxShadow: i === 0 ? `0 0 50px ${palette.glow}` : "none" }}>{i + 1}</div>
                <div style={{ fontFamily: display, fontSize: 24, fontWeight: 700, color: palette.textHi, maxWidth: 180, lineHeight: 1.15 }}>{it.label}</div>
                {it.value ? <div style={{ fontFamily: sans, fontSize: 17, color: palette.accent }}>{it.value}</div> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

// M4 — CARD FLOW (thẻ kính + dấu › giữa)
export const MechCardFlow: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = steps(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map((it, i) => (
          <React.Fragment key={it.id}>
            <Reveal delay={8 + i * 6} variant={variant.revealStyle}>
              <GlassCard palette={palette} accentEdge={i === 0 ? palette.accent : undefined} style={{ padding: "22px 28px", display: "flex", alignItems: "center", gap: 18, opacity: i === 0 ? 1 : 0.7 }}>
                <span style={{ fontFamily: display, fontStyle: "italic", fontSize: 26, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontFamily: display, fontSize: 27, fontWeight: 700, color: palette.textHi }}>{it.label}</span>
                {it.value ? <span style={{ marginLeft: "auto", fontFamily: sans, fontSize: 19, color: palette.accent }}>{it.value}</span> : null}
              </GlassCard>
            </Reveal>
            {i < items.length - 1 ? <div style={{ textAlign: "center", color: palette.accent, fontSize: 26, lineHeight: 0.5 }}>⌄</div> : null}
          </React.Fragment>
        ))}
      </div>
    </SceneShell>
  );
};

// M5 — PROGRESS RAIL (thanh tiến độ lấp đầy)
export const MechProgress: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = steps(segment);
  const total = items.length;
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      {segment.keyLabel ? <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.textHi, marginBottom: 26 }}>{segment.keyLabel}</div> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {items.map((it, i) => {
          const pct = ((i === 0 ? 1 : 0.15) ) * 100; // bước 1 đang chạy
          return (
            <Reveal key={it.id} delay={8 + i * 6} variant="slide">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontFamily: display, fontSize: 24, fontWeight: 700, color: palette.textHi }}>{String(i + 1).padStart(2, "0")} · {it.label}</span>
                  {it.value ? <span style={{ fontFamily: sans, fontSize: 18, color: palette.accent }}>{it.value}</span> : null}
                </div>
                <div style={{ height: 10, background: "rgba(255,255,255,0.05)", borderRadius: 5 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: i === 0 ? palette.accent : "rgba(255,255,255,0.2)", borderRadius: 5 }} />
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// M6 — TIMELINE DOTS (mốc dọc có chấm)
export const MechTimeline: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = steps(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", paddingLeft: 60 }}>
        <div style={{ position: "absolute", left: 24, top: 20, bottom: 20, width: 2, background: `linear-gradient(180deg, ${palette.accent}, ${palette.border})` }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          {items.map((it, i) => (
            <Reveal key={it.id} delay={8 + i * 7} variant={variant.revealStyle}>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: -49, top: 4, width: 24, height: 24, borderRadius: "50%", background: i === 0 ? palette.accent : palette.surfaceSolid, border: `2px solid ${i === 0 ? palette.accent : palette.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontSize: 13, color: i === 0 ? "#0a0c0e" : palette.textMuted }}>{i + 1}</div>
                <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                {it.value ? <div style={{ fontFamily: sans, fontSize: 19, color: palette.accent, marginTop: 4 }}>{it.value}</div> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};
