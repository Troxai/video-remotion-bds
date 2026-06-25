// ENGINE BIẾN HOÁ THEO CHỦ ĐỀ — trái tim của "không lộ là template".
// Mỗi video chọn 1 palette + 1 biến thể chuyển động dựa trên angle (chủ đề)
// và hash(title) (bài cụ thể). Cùng title => luôn ra cùng skin (deterministic).

import type { Angle, Tone } from "./types";
import { hashString, mulberry32 } from "./lib/hash";

export interface Palette {
  bg: string;
  surface: string;
  surfaceSolid: string;
  border: string;
  textHi: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  glow: string;
  positive: string;
  warning: string;
  critical: string;
  neutral: string;
}

const NEUTRAL = {
  bg: "#0A0C0E",
  surface: "rgba(21,24,28,0.72)",
  surfaceSolid: "#15181C",
  border: "rgba(255,255,255,0.09)",
  textHi: "#FFFFFF",
  text: "#E4E6EB",
  textMuted: "rgba(255,255,255,0.45)",
  positive: "#34D399",
  warning: "#FB7185",
  critical: "#F87171",
};

// Bảng "accent" cao cấp — tất cả đều thuộc gam tạp chí, không màu thuần rực.
const ACCENTS = {
  champagne: "#C5A880",
  copper: "#D08A5A",
  emerald: "#5BD6A0",
  teal: "#56C7C0",
  sapphire: "#6AA6F0",
  amber: "#E0B15E",
  rose: "#E0909E",
  platinum: "#BFC6CE",
};

// Mỗi GÓC NHÌN (angle) có 1 "gia đình màu" hợp tông cảm xúc.
// hash(title) chọn 1 trong các accent của gia đình đó -> bài khác nhau khác skin.
const FAMILIES: Record<Angle, (keyof typeof ACCENTS)[]> = {
  DONG_Y: ["champagne", "copper", "amber"],
  CO_HOI: ["emerald", "champagne", "teal"],
  PHAN_BIEN: ["sapphire", "platinum", "teal"],
  CANH_BAO: ["amber", "copper", "rose"],
  TRUNG_LAP: ["platinum", "teal", "champagne"],
};

function hexToRgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function getPalette(title: string, angle: Angle): Palette {
  const fam = FAMILIES[angle] ?? FAMILIES.TRUNG_LAP;
  const idx = hashString(title) % fam.length;
  const accent = ACCENTS[fam[idx]];
  return {
    ...NEUTRAL,
    accent,
    accentSoft: hexToRgba(accent, 0.18),
    glow: hexToRgba(accent, 0.1),
    neutral: accent, // tone "neutral" lấy accent để giữ chất brand
  };
}

export function toneColor(tone: Tone, p: Palette): string {
  switch (tone) {
    case "positive":
      return p.positive;
    case "warning":
      return p.warning;
    case "critical":
      return p.critical;
    default:
      return p.accent;
  }
}

// Biến thể bố cục / chuyển động — để 2 video cùng layout vẫn "cảm giác" khác nhau.
export interface Variant {
  anchor: "left" | "right"; // lệch trái/phải cho bố cục bất đối xứng
  kenBurns: 0 | 1 | 2 | 3; // hướng zoom/pan nền
  revealStyle: "rise" | "fade" | "slide"; // kiểu xuất hiện item
  cornerAccent: "tl" | "tr" | "bl" | "br"; // góc đặt vạch accent trang trí
}

export function getVariant(title: string): Variant {
  const rnd = mulberry32(hashString(title) ^ 0x9e3779b9);
  const anchors: Variant["anchor"][] = ["left", "right"];
  const reveals: Variant["revealStyle"][] = ["rise", "fade", "slide"];
  const corners: Variant["cornerAccent"][] = ["tl", "tr", "bl", "br"];
  return {
    anchor: anchors[Math.floor(rnd() * anchors.length)],
    kenBurns: Math.floor(rnd() * 4) as Variant["kenBurns"],
    revealStyle: reveals[Math.floor(rnd() * reveals.length)],
    cornerAccent: corners[Math.floor(rnd() * corners.length)],
  };
}

export const fontsNote =
  "Fonts nạp qua @remotion/google-fonts trong src/fonts.ts";
