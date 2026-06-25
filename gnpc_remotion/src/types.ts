// Schema khớp 100% output JSON của prompt 4o-mini (bản premium).
// Các field do pipeline điền sau là optional (audio, background).

export type SegmentType =
  | "hook"
  | "context"
  | "facts"
  | "mechanism"
  | "impact"
  | "risk"
  | "watchpoint"
  | "cta";

export type Angle =
  | "DONG_Y"
  | "PHAN_BIEN"
  | "CANH_BAO"
  | "CO_HOI"
  | "TRUNG_LAP";

export type Tone = "neutral" | "positive" | "warning" | "critical";

export type Primitive =
  | "comparison"
  | "big_number"
  | "popup"
  | "card"
  | "flow"
  | "icon"
  | "chart";

export type Layout =
  | "equation"
  | "orbit"
  | "bars"
  | "process"
  | "radial"
  | "statement"
  | "boundary"
  | "timeline"
  | "checklist";

export interface VisualItem {
  id: string;
  label: string;
  value?: string;
  tone: Tone;
  primitive: Primitive;
  voiceCue?: string;
}

export interface VisualDsl {
  layout: Layout;
  conclusion: string;
  items: VisualItem[];
  revealOrder?: string[];
}

export interface Segment {
  type: SegmentType;
  durationSeconds: number;
  narration: string;
  keyNumber?: string;
  keyLabel?: string;
  visualNote?: string;
  chartType?: string;
  visualDsl: VisualDsl;
  // pipeline-filled (optional):
  audioDurationSeconds?: number;
  audioSrc?: string; // staticFile path hoặc URL TTS
  backgroundImage?: string; // staticFile path hoặc URL ảnh nền
  backgroundPosition?: string;
}

export interface VideoScript {
  title: string;
  angle: Angle;
  mainThesis: string;
  dataHeadline: string;
  heroStat: string;
  heroStatLabel: string;
  totalDuration: number;
  suggestedHashtags: string[];
  keywords: string[];
  segments: Segment[];
}
