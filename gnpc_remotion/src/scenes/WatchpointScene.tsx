import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const WatchpointScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items.slice(0, 3);
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.watchpoint} conclusion={segment.visualDsl.conclusion}>
      {segment.keyLabel ? (
        <Reveal delay={4} variant="fade">
          <div style={{ fontFamily: display, fontSize: 40, fontWeight: 700, color: palette.textHi, marginBottom: 26 }}>{segment.keyLabel}</div>
        </Reveal>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map((it, i) => {
          const delay = revealFrame(segment.narration, it.voiceCue, i, items.length, audioDur, FPS);
          return (
            <Reveal key={it.id} delay={delay} variant={variant.revealStyle} sfx>
              <GlassCard palette={palette} style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 26 }}>
                <div style={{ fontFamily: display, fontStyle: "italic", fontSize: 64, fontWeight: 800, color: palette.accent, width: 90, textAlign: "center" }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ borderLeft: "1px solid " + palette.border, paddingLeft: 26, flex: 1 }}>
                  <div style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: palette.textHi }}>{it.label}</div>
                  {it.value ? (
                    <div style={{ display: "inline-block", marginTop: 10, fontFamily: sans, fontSize: 20, color: palette.accent, background: palette.accentSoft, borderRadius: 999, padding: "6px 18px" }}>
                      {it.value}
                    </div>
                  ) : null}
                </div>
              </GlassCard>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
