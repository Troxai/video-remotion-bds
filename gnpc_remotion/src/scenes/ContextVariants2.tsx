import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";

/* =========================================================================
   3 PHƯƠNG ÁN BỔ SUNG CHO SCENE 2 (CONTEXT) — D / E / F
   Data: items[0] = lõi, items[1..3] = vệ tinh (mảnh ghép phụ).
   ========================================================================= */

// ---------- D — EDITORIAL SPLIT (2 cột bất đối xứng) ----------
export const ContextSplit: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);
  const leftFirst = variant.anchor === "left";

  const Facets = (
    <div style={{ flex: "0 0 38%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 0 }}>
      <div style={{ fontFamily: sans, fontSize: 17, letterSpacing: 5, color: palette.textMuted, textTransform: "uppercase", marginBottom: 18 }}>
        Bề nổi
      </div>
      {sats.map((s, i) => (
        <Reveal key={s.id} delay={10 + i * 6} variant={variant.revealStyle}>
          <div style={{ padding: "20px 0", borderTop: `1px solid ${palette.border}` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontFamily: display, fontStyle: "italic", fontSize: 20, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontFamily: display, fontSize: 28, fontWeight: 600, color: palette.text }}>{s.label}</span>
            </div>
            {s.value ? <div style={{ fontFamily: sans, fontSize: 16, color: palette.textMuted, marginLeft: 32 }}>{s.value}</div> : null}
          </div>
        </Reveal>
      ))}
    </div>
  );

  const Essence = (
    <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
      <Reveal delay={6} variant="fade">
        <div style={{ display: "flex", gap: 26 }}>
          <div style={{ width: 5, background: `linear-gradient(180deg, ${palette.accent}, transparent)`, borderRadius: 4 }} />
          <div>
            <div style={{ fontFamily: sans, fontSize: 18, letterSpacing: 6, color: palette.accent, textTransform: "uppercase" }}>Bản chất</div>
            <div style={{ fontFamily: display, fontSize: 84, fontWeight: 800, color: palette.textHi, lineHeight: 1.02, marginTop: 10, textShadow: `0 0 50px ${palette.glow}` }}>
              {core?.label}
            </div>
            {core?.value ? <div style={{ fontFamily: sans, fontSize: 24, color: palette.accent, marginTop: 14 }}>{core.value}</div> : null}
          </div>
        </div>
      </Reveal>
    </div>
  );

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", gap: 48, minHeight: 560, alignItems: "stretch" }}>
        {leftFirst ? Facets : Essence}
        <div style={{ width: 1, background: palette.border }} />
        {leftFirst ? Essence : Facets}
      </div>
    </SceneShell>
  );
};

// ---------- E — FAN DECK (thẻ kính xếp xòe 3D) ----------
export const ContextFanDeck: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);

  // thẻ sau (vệ tinh) xoay nhẹ, lùi & mờ; thẻ lõi nổi trên cùng
  const backCfg = [
    { rot: -10, x: -170, y: 40, s: 0.86, op: 0.55 },
    { rot: 10, x: 170, y: 40, s: 0.86, op: 0.55 },
    { rot: 0, x: 0, y: 90, s: 0.92, op: 0.7 },
  ];

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", height: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {sats.map((s, i) => {
          const c = backCfg[i] ?? backCfg[0];
          return (
            <Reveal key={s.id} delay={8 + i * 5} variant="fade" style={{ position: "absolute" }}>
              <div style={{ transform: `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg) scale(${c.s})`, opacity: c.op }}>
                <GlassCard palette={palette} style={{ width: 320, height: 360, padding: 28, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                  <div style={{ fontFamily: display, fontStyle: "italic", fontSize: 18, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</div>
                  <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi, marginTop: 6 }}>{s.label}</div>
                  {s.value ? <div style={{ fontFamily: sans, fontSize: 17, color: palette.textMuted, marginTop: 6 }}>{s.value}</div> : null}
                </GlassCard>
              </div>
            </Reveal>
          );
        })}

        {/* thẻ lõi nổi trên cùng */}
        <Reveal delay={16} variant="rise" style={{ position: "absolute", zIndex: 5 }}>
          <div
            style={{
              width: 360,
              height: 420,
              borderRadius: 26,
              padding: 34,
              background: `linear-gradient(160deg, ${palette.accentSoft}, ${palette.surface})`,
              backdropFilter: "blur(16px)",
              border: `1px solid ${palette.accent}66`,
              boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 90px ${palette.glow}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: sans, fontSize: 16, letterSpacing: 5, color: palette.textMuted, textTransform: "uppercase" }}>Bản chất</div>
            <div>
              <div style={{ fontFamily: display, fontSize: 52, fontWeight: 800, color: palette.textHi, lineHeight: 1.05 }}>{core?.label}</div>
              {core?.value ? <div style={{ fontFamily: sans, fontSize: 22, color: palette.accent, marginTop: 12 }}>{core.value}</div> : null}
            </div>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};

// ---------- F — NUMBERED GRID (banner lõi + 3 cột số lớn) ----------
export const ContextNumberedGrid: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        {/* banner lõi */}
        <Reveal delay={6} variant="fade">
          <GlassCard palette={palette} borderColor={`${palette.accent}44`} accentEdge={palette.accent} style={{ padding: "30px 34px", textAlign: "center", background: `linear-gradient(90deg, ${palette.accentSoft}, ${palette.surface})` }}>
            <div style={{ fontFamily: sans, fontSize: 17, letterSpacing: 6, color: palette.textMuted, textTransform: "uppercase" }}>Thực chất là</div>
            <div style={{ fontFamily: display, fontSize: 56, fontWeight: 800, color: palette.textHi, marginTop: 6, textShadow: `0 0 40px ${palette.glow}` }}>{core?.label}</div>
          </GlassCard>
        </Reveal>

        {/* đường nối ngang mảnh */}
        <div style={{ height: 1, background: palette.border, position: "relative" }}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "space-around", flexDirection: "row", top: -5 }}>
            {sats.map((s) => (
              <div key={s.id} style={{ width: 9, height: 9, borderRadius: "50%", background: palette.accent }} />
            ))}
          </AbsoluteFill>
        </div>

        {/* 3 cột số lớn */}
        <div style={{ display: "flex", gap: 24 }}>
          {sats.map((s, i) => (
            <Reveal key={s.id} delay={12 + i * 6} variant={variant.revealStyle} style={{ flex: 1 }}>
              <div style={{ textAlign: "center", paddingTop: 8 }}>
                <div style={{ fontFamily: display, fontStyle: "italic", fontWeight: 800, fontSize: 92, color: palette.accent, lineHeight: 1, textShadow: `0 0 40px ${palette.glow}` }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi, marginTop: 12 }}>{s.label}</div>
                {s.value ? <div style={{ fontFamily: sans, fontSize: 18, color: palette.textMuted, marginTop: 6 }}>{s.value}</div> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};
