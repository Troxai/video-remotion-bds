import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";
import type { VisualItem } from "../types";

const FPS = 30;

export const RiskScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;
  let positives = items.filter((i) => i.tone === "positive");
  let negatives = items.filter((i) => i.tone === "critical" || i.tone === "warning");
  if (positives.length === 0 && negatives.length === 0) {
    const half = Math.ceil(items.length / 2);
    positives = items.slice(0, half);
    negatives = items.slice(half);
  }

  const posDelay = revealFrame(segment.narration, positives[0]?.voiceCue, 0, items.length, audioDur, FPS);
  const negDelay = revealFrame(segment.narration, negatives[0]?.voiceCue, 1, items.length, audioDur, FPS);

  const Column: React.FC<{ title: string; color: string; symbol: string; list: VisualItem[]; delay: number }> = ({ title, color, symbol, list, delay }) => (
    <Reveal delay={delay} variant={variant.revealStyle} style={{ flex: 1 }} sfx>
      <GlassCard palette={palette} borderColor={"" + color + "40"} style={{ padding: "30px 28px", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid " + color + "30", paddingBottom: 16, marginBottom: 18 }}>
          <span style={{ color, fontSize: 22 }}>{symbol}</span>
          <span style={{ fontFamily: sans, fontSize: 22, letterSpacing: 3, color, textTransform: "uppercase", fontWeight: 700 }}>{title}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {list.map((it, i) => (
            <div key={it.id} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <span style={{ color, fontSize: 24, fontWeight: 800, lineHeight: 1.2 }}>{symbol}</span>
              <div>
                <div style={{ fontFamily: display, fontSize: 27, fontWeight: 600, color: palette.textHi, lineHeight: 1.25 }}>{it.label}</div>
                {it.value ? <div style={{ fontFamily: sans, fontSize: 19, color }}>{it.value}</div> : null}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </Reveal>
  );

  return (
    <SceneShell palette={palette} variant={variant} kicker={SECTION_KICKER.risk} conclusion={segment.visualDsl.conclusion}>
      <div style={{ display: "flex", gap: 24, alignItems: "stretch", minHeight: 520 }}>
        <Column title="Được / Lợi thế" color={palette.positive} symbol="✓" list={positives} delay={posDelay} />
        <Column title="Mất / Rủi ro" color={palette.critical} symbol="✕" list={negatives} delay={negDelay} />
      </div>
    </SceneShell>
  );
};
