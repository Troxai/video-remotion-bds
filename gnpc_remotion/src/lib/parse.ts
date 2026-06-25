// Tiện ích phân tích value chuỗi -> số (để vẽ bar chart, donut).
// Xử lý kiểu Việt: "11.344 tỷ" -> 11344 ; "14,6 triệu" -> 14.6 ; "10.000 m2" -> 10000.

export function parseNumber(value?: string): number | null {
  if (!value) return null;
  const token = value.replace(/[^0-9.,]/g, "").trim();
  if (!token) return null;
  // bỏ dấu chấm (phân tách nghìn), đổi phẩy thành dấu thập phân
  const normalized = token.replace(/\./g, "").replace(/,/g, ".");
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : null;
}

export function parsePercent(value?: string): number | null {
  if (!value || !value.includes("%")) return null;
  return parseNumber(value);
}

export function hasPercent(value?: string): boolean {
  return !!value && value.includes("%");
}

// Tách label kiểu "ĐẤT VÀNG ↔ ÁP LỰC" thành 2 vế.
export function splitComparison(label: string): [string, string] | null {
  const seps = ["↔", "<->", " vs ", " VS ", "—", " — "];
  for (const s of seps) {
    if (label.includes(s)) {
      const parts = label.split(s).map((x) => x.trim());
      if (parts.length >= 2 && parts[0] && parts[1]) {
        return [parts[0], parts[1]];
      }
    }
  }
  return null;
}
