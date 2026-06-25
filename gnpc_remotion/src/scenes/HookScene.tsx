import React from "react";
import type { SceneProps } from "./sceneProps";
import { SECTION_KICKER } from "./sceneProps";
import { SceneShell } from "../components/SceneShell";
import { GlassCard } from "../components/GlassCard";
import { Reveal } from "../components/Reveal";
import { KeyStat } from "../components/KeyStat";
import { toneColor } from "../theme";
import { splitComparison } from "../lib/parse";
import { revealFrame } from "../lib/timing";
import { display, sans } from "../fonts";

const FPS = 30;

export const HookScene: React.FC<SceneProps> = ({ segment, palette, variant }) => {
  const items = segment.visualDsl.items;
  const cmp = items.find((i) => i.primitive === "comparison");
  const big = items.find((i) => i.primitive === "big_number");
  const popup = items.find((i) => i.primitive === "popup");
  const audioDur = segment.audioDurationSeconds ?? segment.durationSeconds ?? 8;

  const pair = cmp ? splitComparison(cmp.label) : null;
  const leftLabel = pair ? pair[0] : "CƠ HỘI";
  const rightLabel = pair ? pair[1] : "THÁCH THỨC";

  // Voice-synced delays
  const cmpDelay = revealFrame(segment.narration, cmp?.voiceCue, 0, items.length, audioDur, FPS);
  const bigDelay = revealFrame(segment.narration, big?.voiceCue, 1, items.length, audioDur, FPS);
  const popupDelay = revealFrame(segment.narration, popup?.voiceCue, 2, items.length, audioDur, FPS);

  return (
    <SceneShell
      palette={palette}
      variant={variant}
      kicker={SECTION_KICKER.hook}
      conclusion={segment.visualDsl.conclusion}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <Reveal delay={cmpDelay} sfx variant={variant.revealStyle}>
          <div style={{ display: "flex", gap: 24 }}>
            <GlassCard palette={palette} borderColor={palette.accentSoft} accentEdge={palette.accent} style={{ flex: 1, padding: "32px 30px" }}>
              <div style={{ fontFamily: sans, fontSize: 20, letterSpacing: 3, color: palette.textMuted, textTransform: "uppercase" }}>Cơ hội</div>
              <div style={{ fontFamily: display, fontSize: 46, fontWeight: 700, color: palette.accent, marginTop: 8 }}>{leftLabel}</div>
            </GlassCard>
            <GlassCard palette={palette} borderColor="rgba(248,113,113,0.3)" accentEdge={palette.critical} style={{ flex: 1, padding: "32px 30px" }}>
              <div style={{ fontFamily: sans, fontSize: 20, letterSpacing: 3, color: palette.textMuted, textTransform: "uppercase" }}>Thách thức</div>
              <div style={{ fontFamily: display, fontSize: 46, fontWeight: 700, color: palette.critical, marginTop: 8 }}>{rightLabel}</div>
            </GlassCard>
          </div>
        </Reveal>

        <Reveal delay={bigDelay} sfx variant={variant.revealStyle}>
          <div style={{ textAlign: variant.anchor === "left" ? "left" : "center" }}>
            <KeyStat palette={palette} number={segment.keyNumber ?? big?.value ?? ""} label={segment.keyLabel ?? big?.label} size={170} align={variant.anchor === "left" ? "left" : "center"} />
          </div>
        </Reveal>

        {popup ? (
          <Reveal delay={popupDelay} sfx variant="fade">
            <div style={{ display: "flex", justifyContent: variant.anchor === "left" ? "flex-start" : "center" }}>
              <div style={{ fontFamily: sans, fontSize: 24, color: toneColor(popup.tone, palette), background: "rgba(255,255,255,0.04)", border: "1px solid " + toneColor(popup.tone, palette) + "40", borderRadius: 999, padding: "12px 28px", fontWeight: 600 }}>
                ⚠ {popup.label}{popup.value ? "  ·  " + popup.value : ""}
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </SceneShell>
  );
};
