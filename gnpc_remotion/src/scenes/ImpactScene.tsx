import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { KeyStat } from "../components/KeyStat";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const ImpactScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const hero = items[0];
  const supports = items.slice(1, 3);
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;

  const heroDelay = revealFrame(segment.narration, hero?.voiceCue, 0, items.length, audioDur, FPS);

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.impact} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {hero ? (
          <Reveal delay={heroDelay} sfx variant={variant.revealStyle}>
            <KeyStat palette={palette} number={hero.value ?? ""} label={hero.label} size={140} />
          </Reveal>
        ) : null}
        {supports.length > 0 ? (
          <div style={{ display: "flex", gap: 20 }}>
            {supports.map((item, i) => {
              const delay = revealFrame(segment.narration, item.voiceCue, i + 1, items.length, audioDur, FPS);
              return (
                <Reveal key={item.id} delay={delay} sfx variant={variant.revealStyle}>
                  <GlassCard palette={palette} borderColor={palette.accentSoft} style={{ flex: 1, padding: "22px 24px", textAlign: "center" }}>
                    <div style={{ fontFamily: display, fontSize: 38, fontWeight: 700, color: palette.accent }}>{item.value}</div>
                    <div style={{ fontFamily: sans, fontSize: 18, fontWeight: 600, color: palette.textMuted, marginTop: 6 }}>{item.label}</div>
                  </GlassCard>
                </Reveal>
              );
            })}
          </div>
        ) : null}
      </div>
    </SceneShell>
  );
};
