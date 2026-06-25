import type React from "react";
import type { SegmentType } from "./types";
import type { SceneProps } from "./scenes/sceneProps";

// ---- bản gốc ----
import { HookScene } from "./scenes/HookScene";
import { ContextScene } from "./scenes/ContextScene";
import { FactsScene } from "./scenes/FactsScene";
import { MechanismScene } from "./scenes/MechanismScene";
import { ImpactScene } from "./scenes/ImpactScene";
import { RiskScene } from "./scenes/RiskScene";
import { WatchpointScene } from "./scenes/WatchpointScene";
import { CtaScene } from "./scenes/CtaScene";

// ---- biến thể Context (A–F) ----
import { ContextConstellation, ContextSpotlight, ContextStrata } from "./scenes/ContextVariants";
import { ContextSplit, ContextFanDeck, ContextNumberedGrid } from "./scenes/ContextVariants2";

// ---- biến thể Hook ----
import { HookMono, HookTicker, HookDiagonal, HookStack, HookRing } from "./scenes/HookVariants";
// ---- biến thể Facts ----
import { FactsHBars, FactsLollipop, FactsRanking, FactsHero, FactsBubble } from "./scenes/FactsVariants";
// ---- biến thể Mechanism ----
import { MechChevron, MechPath, MechCardFlow, MechProgress, MechTimeline } from "./scenes/MechanismVariants";
// ---- biến thể Impact ----
import { ImpactHero, ImpactGauge, ImpactChips, ImpactQuote, ImpactRadial } from "./scenes/ImpactVariants";
// ---- biến thể Risk ----
import { RiskScale, RiskLedger, RiskWarningFirst, RiskQuadrant, RiskMeter } from "./scenes/RiskVariants";
// ---- biến thể Watchpoint ----
import { WatchTimeline, WatchChecklist, WatchColumns, WatchQuestions, WatchRadar } from "./scenes/WatchpointVariants";

/* =========================================================================
   THƯ VIỆN LAYOUT — mỗi scene có nhiều biến thể (bản gốc + 5 bản mới).
   ========================================================================= */
export const VARIANTS: Record<SegmentType, Record<string, React.FC<SceneProps>>> = {
  hook: {
    equation: HookScene, // gốc
    mono: HookMono,
    ticker: HookTicker,
    diagonal: HookDiagonal,
    stack: HookStack,
    ring: HookRing,
  },
  context: {
    orbit: ContextScene, // gốc
    constellation: ContextConstellation, // A
    spotlight: ContextSpotlight, // B
    strata: ContextStrata, // C
    split: ContextSplit, // D
    fandeck: ContextFanDeck, // E
    grid: ContextNumberedGrid, // F
  },
  facts: {
    bars: FactsScene, // gốc
    hbars: FactsHBars,
    lollipop: FactsLollipop,
    ranking: FactsRanking,
    hero: FactsHero,
    bubble: FactsBubble,
  },
  mechanism: {
    stepper: MechanismScene, // gốc
    chevron: MechChevron,
    path: MechPath,
    cardflow: MechCardFlow,
    progress: MechProgress,
    timeline: MechTimeline,
  },
  impact: {
    auto: ImpactScene, // gốc (tự chọn donut/statement)
    hero: ImpactHero,
    gauge: ImpactGauge,
    chips: ImpactChips,
    quote: ImpactQuote,
    radial: ImpactRadial,
  },
  risk: {
    boundary: RiskScene, // gốc
    scale: RiskScale,
    ledger: RiskLedger,
    warningfirst: RiskWarningFirst,
    quadrant: RiskQuadrant,
    meter: RiskMeter,
  },
  watchpoint: {
    rows: WatchpointScene, // gốc
    timeline: WatchTimeline,
    checklist: WatchChecklist,
    columns: WatchColumns,
    questions: WatchQuestions,
    radar: WatchRadar,
  },
  cta: {
    checklist: CtaScene, // gốc (1 bản)
  },
};

/* =========================================================================
   ★ ĐỔI LAYOUT MẶC ĐỊNH Ở ĐÂY — chỉ cần sửa giá trị bên phải.
   (xem key hợp lệ trong VARIANTS phía trên)
   ========================================================================= */
export const DEFAULT_VARIANT: Record<SegmentType, string> = {
  hook: "equation",
  context: "split", // ★ D — Editorial Split (anh đã chọn)
  facts: "bars",
  mechanism: "stepper",
  impact: "auto",
  risk: "boundary",
  watchpoint: "rows",
  cta: "checklist",
};

// override per-video: truyền props.variants = { context: "fandeck", facts: "hero", ... }
export function resolveScene(
  type: SegmentType,
  override?: string
): React.FC<SceneProps> {
  const reg = VARIANTS[type];
  if (!reg) return VARIANTS.hook.equation;
  const key = override && reg[override] ? override : DEFAULT_VARIANT[type];
  return reg[key] ?? reg[DEFAULT_VARIANT[type]] ?? Object.values(reg)[0];
}
