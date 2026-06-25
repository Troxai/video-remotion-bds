import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const ContextScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.context} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {items.slice(0, 4).map((item, i) => {
          const delay = revealFrame(segment.narration, item.voiceCue, i, items.length, audioDur, FPS);
          return (
            <Reveal key={item.id} delay={delay} sfx variant={variant.revealStyle}>
              <GlassCard palette={palette} borderColor={palette.accentSoft} style={{ padding: "22px 28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: palette.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 17, fontWeight: 700, color: palette.accent }}>{i + 1}</div>
                  <div>
                    <div style={{ fontFamily: sans, fontSize: 22, fontWeight: 700, color: palette.textHi }}>{item.label}</div>
                    {item.value ? <div style={{ fontFamily: display, fontSize: 30, fontWeight: 700, color: palette.accent, marginTop: 2 }}>{item.value}</div> : null}
                  </div>
                </div>
              </GlassCard>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
