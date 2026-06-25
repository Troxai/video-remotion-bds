import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";

/* =========================================================================
   3 PHƯƠNG ÁN LAYOUT CAO CẤP CHO SCENE 2 (CONTEXT)
   Dùng chung data: items[0] = lõi (trung tâm), items[1..3] = vệ tinh.
   ========================================================================= */

// ---------- A — CONSTELLATION (chòm sao tinh tế) ----------
export const ContextConstellation: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);
  // vị trí vệ tinh quanh lõi (theo % của vùng nội dung)
  const pos = [
    { x: 50, y: 8 },
    { x: 12, y: 64 },
    { x: 88, y: 64 },
  ];
  const ring = spring({ frame: frame - 4, fps, config: { damping: 200 } });

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", height: 660, width: "100%" }}>
        {/* vòng tròn đồng tâm tạo chiều sâu */}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 0.5 }}>
          {[560, 420, 280].map((d, i) => (
            <div
              key={d}
              style={{
                position: "absolute",
                width: d * ring,
                height: d * ring,
                borderRadius: "50%",
                border: `1px solid ${i === 0 ? palette.border : palette.accentSoft}`,
              }}
            />
          ))}
        </AbsoluteFill>

        {/* cung nối lõi -> vệ tinh */}
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {sats.map((_, i) => {
            const p = pos[i] ?? pos[0];
            const x2 = (p.x / 100) * 936;
            const y2 = (p.y / 100) * 660 + 40;
            const cx = 936 / 2;
            const cy = 660 / 2;
            const mx = (cx + x2) / 2 + (i === 0 ? 0 : i === 1 ? -60 : 60);
            const my = (cy + y2) / 2;
            return (
              <path
                key={i}
                d={`M ${cx} ${cy} Q ${mx} ${my} ${x2} ${y2}`}
                fill="none"
                stroke={palette.accentSoft}
                strokeWidth={1.5}
                strokeDasharray="2 9"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* lõi phát sáng */}
        <Reveal delay={8} variant="fade" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: `radial-gradient(circle at 50% 35%, ${palette.accentSoft}, ${palette.surface})`,
              backdropFilter: "blur(16px)",
              border: `1px solid ${palette.accent}55`,
              boxShadow: `0 0 110px ${palette.glow}, inset 0 0 60px ${palette.glow}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: 30,
            }}
          >
            <div style={{ fontFamily: sans, fontSize: 17, letterSpacing: 5, color: palette.textMuted, textTransform: "uppercase" }}>Bản chất</div>
            <div style={{ fontFamily: display, fontSize: 40, fontWeight: 700, color: palette.textHi, marginTop: 8, lineHeight: 1.1 }}>{core?.label}</div>
            {core?.value ? <div style={{ fontFamily: sans, fontSize: 20, color: palette.accent, marginTop: 10 }}>{core.value}</div> : null}
          </div>
        </Reveal>

        {/* vệ tinh: chấm vàng + số + nhãn (không hộp thô) */}
        {sats.map((s, i) => {
          const p = pos[i] ?? pos[0];
          return (
            <Reveal key={s.id} delay={16 + i * 6} variant={variant.revealStyle} style={{ position: "absolute", top: `${p.y}%`, left: `${p.x}%`, transform: "translate(-50%,-50%)" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 230 }}>
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: palette.accent, boxShadow: `0 0 22px ${palette.accent}` }} />
                <div style={{ fontFamily: display, fontStyle: "italic", fontSize: 22, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</div>
                <div style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: palette.textHi, textAlign: "center", lineHeight: 1.15 }}>{s.label}</div>
                {s.value ? <div style={{ fontFamily: sans, fontSize: 18, color: palette.textMuted }}>{s.value}</div> : null}
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};

// ---------- B — SPOTLIGHT HIERARCHY (trục dọc kiểu tạp chí) ----------
export const ContextSpotlight: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", height: 660, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* luồng sáng từ trên hội tụ xuống lõi */}
        <AbsoluteFill style={{ alignItems: "center" }}>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "240px solid transparent",
              borderRight: "240px solid transparent",
              borderTop: `420px solid ${palette.glow}`,
              opacity: 0.6,
              filter: "blur(8px)",
            }}
          />
        </AbsoluteFill>

        {/* lõi: dòng serif lớn giữa 2 đường kẻ mảnh */}
        <Reveal delay={8} variant="fade" style={{ marginTop: 60 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 90, height: 1, background: palette.accent, margin: "0 auto 22px" }} />
            <div style={{ fontFamily: sans, fontSize: 18, letterSpacing: 7, color: palette.textMuted, textTransform: "uppercase" }}>Thực chất đây là</div>
            <div style={{ fontFamily: display, fontSize: 88, fontWeight: 800, color: palette.textHi, lineHeight: 1.05, margin: "12px 0", textShadow: `0 0 50px ${palette.glow}` }}>{core?.label}</div>
            <div style={{ width: 90, height: 1, background: palette.accent, margin: "22px auto 0" }} />
          </div>
        </Reveal>

        {/* 3 trụ kính ở đáy */}
        <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
          {sats.map((s, i) => (
            <Reveal key={s.id} delay={16 + i * 6} variant={variant.revealStyle} style={{ flex: 1 }}>
              <GlassCard palette={palette} style={{ padding: "26px 20px", textAlign: "center", borderTop: `2px solid ${palette.accent}` }}>
                <div style={{ fontFamily: display, fontStyle: "italic", fontSize: 20, color: palette.accent, marginBottom: 8 }}>{String(i + 1).padStart(2, "0")}</div>
                <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: palette.textHi, lineHeight: 1.15 }}>{s.label}</div>
                {s.value ? <div style={{ fontFamily: sans, fontSize: 17, color: palette.textMuted, marginTop: 6 }}>{s.value}</div> : null}
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

// ---------- C — DEPTH STRATA (bóc tách từng lớp) ----------
export const ContextStrata: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const core = items[0];
  const sats = items.slice(1, 4);
  const layers = [core, ...sats].filter(Boolean);

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", paddingLeft: 44 }}>
        {/* rail dọc bên trái */}
        <div style={{ position: "absolute", left: 14, top: 14, bottom: 14, width: 2, background: `linear-gradient(180deg, ${palette.accent}, ${palette.border})` }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {layers.map((it, i) => {
            const isCore = i === 0;
            const indent = i * 36; // lùi dần tạo chiều sâu
            const op = isCore ? 1 : 1 - i * 0.16;
            return (
              <Reveal key={it!.id} delay={8 + i * 7} variant={variant.revealStyle}>
                <div style={{ position: "relative", marginLeft: indent }}>
                  <div style={{ position: "absolute", left: -38 + 0, top: 30, width: 16, height: 16, borderRadius: "50%", background: isCore ? palette.accent : "rgba(255,255,255,0.25)", border: `3px solid ${palette.bg}`, boxShadow: isCore ? `0 0 0 6px ${palette.accentSoft}` : "none" }} />
                  <GlassCard
                    palette={palette}
                    borderColor={isCore ? `${palette.accent}55` : palette.border}
                    accentEdge={isCore ? palette.accent : undefined}
                    style={{ padding: isCore ? "30px 32px" : "22px 28px", opacity: op, background: isCore ? `linear-gradient(90deg, ${palette.accentSoft}, ${palette.surface})` : palette.surface }}
                  >
                    <div style={{ fontFamily: sans, fontSize: 15, letterSpacing: 4, color: palette.textMuted, textTransform: "uppercase" }}>
                      {isCore ? "Lớp lõi" : `Lớp ${i}`}
                    </div>
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16 }}>
                      <div style={{ fontFamily: display, fontSize: isCore ? 42 : 30, fontWeight: 700, color: palette.textHi, marginTop: 4 }}>{it!.label}</div>
                      {it!.value ? <div style={{ fontFamily: sans, fontSize: 20, color: palette.accent, fontWeight: 600 }}>{it!.value}</div> : null}
                    </div>
                  </GlassCard>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
