import { loadFont as loadDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSerifAlt } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";

// Inline options để TypeScript suy literal type cho subsets/weights (không spread).
export const display = loadDisplay("normal", {
  weights: ["400", "700", "800"],
  subsets: ["latin", "vietnamese"],
  ignoreTooManyRequestsWarning: true,
}).fontFamily; // tiêu đề / từ khóa / keyNumber

// Cinzel chỉ có subset latin (dùng cho chữ số lớn).
export const serifAlt = loadSerifAlt("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
}).fontFamily;

export const sans = loadSans("normal", {
  weights: ["300", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  ignoreTooManyRequestsWarning: true,
}).fontFamily; // số liệu, label, chú thích
