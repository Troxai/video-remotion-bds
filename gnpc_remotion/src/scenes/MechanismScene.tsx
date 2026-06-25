import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const MechanismScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.mechanism} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {items.slice(0, 4).map((item, i) => {
          const delay = revealFrame(segment.narration, item.voiceCue, i, items.length, audioDur, FPS);
          const isLast = i === Math.min(items.length, 4) - 1;
          return (
            <React.Fragment key={item.id}>
              <Reveal delay={delay} variant={variant.revealStyle}>
                <GlassCard palette={palette} borderColor={palette.accentSoft} style={{ flex: 1, padding: "20px 16px", textAlign: "center", minWidth: 160 }}>
                  <div style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: palette.accent }}>{String(i + 1).padStart(2, "0")}</div>
                  <div style={{ fontFamily: sans, fontSize: 18, fontWeight: 600, color: palette.textHi, marginTop: 8 }}>{item.label}</div>
                  {item.value ? <div style={{ fontFamily: display, fontSize: 22, fontWeight: 700, color: palette.accent, marginTop: 4 }}>{item.value}</div> : null}
                </GlassCard>
              </Reveal>
              {!isLast ? <div style={{ fontFamily: display, fontSize: 28, color: palette.accent, flexShrink: 0 }}>→</div> : null}
            </React.Fragment>
          );
        })}
      </div>
    </SceneShell>
  );
};
