import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { display, sans } from "../fonts";

/* 5 BIẾN THỂ BỔ SUNG CHO SCENE 7 — WATCHPOINT (chỉ báo cần theo dõi) */

const useWatch = (segment: SceneProps["segment"]) => segment.visualDsl.items.slice(0, 3);

// W2 — VERTICAL TIMELINE (mốc dọc nối chấm)
export const WatchTimeline: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = useWatch(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      <div style={{ position: "relative", paddingLeft: 64 }}>
        <div style={{ position: "absolute", left: 26, top: 16, bottom: 16, width: 2, background: `linear-gradient(180deg, ${palette.accent}, ${palette.border})` }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          {items.map((it, i) => (
            <Reveal key={it.id} delay={8 + i * 7} variant={variant.revealStyle}>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: -53, top: 0, width: 30, height: 30, borderRadius: "50%", background: palette.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontSize: 16, fontWeight: 800, color: "#0a0c0e", boxShadow: `0 0 22px ${palette.glow}` }}>{i + 1}</div>
                <div style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                {it.value ? <div style={{ fontFamily: sans, fontSize: 19, color: palette.accent, marginTop: 4 }}>{it.value}</div> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

// W3 — CHECKLIST CARDS (thẻ tick)
export const WatchChecklist: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = useWatch(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((it, i) => (
          <Reveal key={it.id} delay={8 + i * 6} variant={variant.revealStyle}>
            <GlassCard palette={palette} style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, border: `2px solid ${palette.accent}`, display: "flex", alignItems: "center", justifyContent: "center", color: palette.accent, fontSize: 24 }}>☐</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                {it.value ? <div style={{ fontFamily: sans, fontSize: 18, color: palette.accent }}>{it.value}</div> : null}
              </div>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};

// W4 — BIG COLUMNS (3 cột số lớn)
export const WatchColumns: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = useWatch(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", gap: 22 }}>
        {items.map((it, i) => (
          <Reveal key={it.id} delay={8 + i * 6} variant={variant.revealStyle} style={{ flex: 1 }}>
            <GlassCard palette={palette} style={{ padding: "30px 22px", textAlign: "center", height: "100%", borderTop: `2px solid ${palette.accent}` }}>
              <div style={{ fontFamily: display, fontStyle: "italic", fontSize: 80, fontWeight: 800, color: palette.accent, lineHeight: 1, textShadow: `0 0 30px ${palette.glow}` }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: palette.textHi, marginTop: 16, lineHeight: 1.2 }}>{it.label}</div>
              {it.value ? <div style={{ fontFamily: sans, fontSize: 17, color: palette.textMuted, marginTop: 8 }}>{it.value}</div> : null}
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};

// W5 — QUESTION CARDS (dạng câu hỏi "?")
export const WatchQuestions: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = useWatch(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((it, i) => (
          <Reveal key={it.id} delay={8 + i * 6} variant="slide">
            <GlassCard palette={palette} accentEdge={palette.accent} style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 24 }}>
              <span style={{ fontFamily: display, fontSize: 60, fontWeight: 800, color: palette.accent, lineHeight: 1 }}>?</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                {it.value ? <div style={{ display: "inline-block", marginTop: 8, fontFamily: sans, fontSize: 17, color: palette.accent, background: palette.accentSoft, borderRadius: 999, padding: "5px 16px" }}>{it.value}</div> : null}
              </div>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};

// W6 — RADAR LIST (chấm nhịp + danh sách giám sát)
export const WatchRadar: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = useWatch(segment);
  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        {items.map((it, i) => (
          <Reveal key={it.id} delay={8 + i * 6} variant="fade">
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 0", borderBottom: `1px solid ${palette.border}` }}>
              <div style={{ position: "relative", width: 22, height: 22 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: palette.accent }} />
                <div style={{ position: "absolute", inset: -8, borderRadius: "50%", border: `1px solid ${palette.accent}55` }} />
              </div>
              <span style={{ fontFamily: display, fontStyle: "italic", fontSize: 24, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ flex: 1, fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.textHi }}>{it.label}</span>
              {it.value ? <span style={{ fontFamily: sans, fontSize: 18, color: palette.textMuted }}>{it.value}</span> : null}
            </div>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};
