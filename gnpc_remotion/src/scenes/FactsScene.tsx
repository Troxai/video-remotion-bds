import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const FactsScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;
  const maxVal = Math.max(...items.map(i => parseFloat(i.value || "0") || 0), 1);

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.facts} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {items.map((item, i) => {
          const delay = revealFrame(segment.narration, item.voiceCue, i, items.length, audioDur, FPS);
          const val = parseFloat(item.value || "0") || 0;
          const barW = Math.max(8, (val / maxVal) * 100);
          return (
            <Reveal key={item.id} delay={delay} sfx variant={variant.revealStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 180, fontFamily: sans, fontSize: 20, fontWeight: 600, color: palette.textMuted, textAlign: "right" }}>{item.label}</div>
                <div style={{ flex: 1, height: 44, background: "rgba(255,255,255,0.04)", borderRadius: 8, overflow: "hidden", position: "relative" }}>
                  <div style={{ width: barW + "%", height: "100%", background: palette.accent, borderRadius: 8, transition: "width 0.6s ease-out" }} />
                </div>
                <div style={{ width: 100, fontFamily: display, fontSize: 26, fontWeight: 700, color: palette.textHi }}>{item.value}</div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
