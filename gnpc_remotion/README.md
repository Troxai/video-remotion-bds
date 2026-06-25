# Góc Nhìn Đa Chiều — Premium Adaptive Remotion Template

Template render video dọc (1080×1920) cho kênh phân tích bất động sản.
Nhận thẳng JSON `VideoScript` từ prompt 4o-mini (bản premium) → ra video chuẩn "tạp chí tài chính", tối ưu **mute-first**, và **tự biến hoá theo từng chủ đề** nên người xem không nhận ra là template.

## Chạy thử (3 lệnh)
```bash
npm install
npm run studio          # mở Remotion Studio, xem ngay bằng example.json
# render ra file:
npm run render          # -> out/video.mp4
```

## Ráp vào pipeline cũ
Pipeline của anh: `link báo → 4o-mini → VideoScript JSON → render`.
Phần render cũ thay bằng repo này. Mỗi bài chỉ cần truyền JSON vào:

```bash
# ghi output 4o-mini ra script.json rồi:
npx remotion render GocNhinDaChieu out/video.mp4 --props=./script.json
```

Hoặc trong Node:
```ts
import { renderMedia, selectComposition } from "@remotion/renderer";
import { bundle } from "@remotion/bundler";

const serveUrl = await bundle({ entryPoint: "./src/index.ts" });
const inputProps = { script: videoScriptJson }; // output 4o-mini
const comp = await selectComposition({ serveUrl, id: "GocNhinDaChieu", inputProps });
await renderMedia({ serveUrl, composition: comp, codec: "h264", outputLocation: "out/video.mp4", inputProps });
```
> `durationInFrames` tự tính từ tổng `durationSeconds` (hoặc `audioDurationSeconds` nếu pipeline đã đo TTS).

## Hai field pipeline tự điền sau (không bắt 4o-mini sinh)
Thêm vào mỗi segment trước khi render (template có fallback nên thiếu vẫn chạy):
- `audioSrc`: đường dẫn file TTS (staticFile path trong `public/` hoặc URL). Khi có, scene tự gắn audio + lấy `audioDurationSeconds` làm độ dài.
- `backgroundImage`: ảnh nền (staticFile path hoặc URL). Tự grayscale + Ken Burns + phủ tối, chữ luôn nổi.
- `backgroundPosition`: vd `"center"`, `"top"`.

## Cơ chế "không lộ template" (adaptivity)
`src/theme.ts`:
- **Palette theo `angle`**: mỗi góc nhìn (CẢNH_BÁO / CƠ_HỘI / PHẢN_BIỆN…) có 1 gia đình màu hợp cảm xúc.
- **Biến thể theo `hash(title)`**: bài khác nhau → accent khác, hướng Ken Burns khác, kiểu reveal khác, bố cục lệch trái/phải khác.
- Tất cả **tất định**: cùng title luôn render ra cùng skin (re-render không đổi).

Muốn ép 1 skin cố định (brand mặc định) → sửa `getPalette` trả về 1 palette duy nhất.

## Bản đồ layout → scene (khớp prompt)
| segment.type | visualDsl.layout | file |
|---|---|---|
| hook | equation | `scenes/HookScene.tsx` |
| context | orbit | `scenes/ContextScene.tsx` |
| facts | bars | `scenes/FactsScene.tsx` |
| mechanism | process | `scenes/MechanismScene.tsx` |
| impact | radial/statement | `scenes/ImpactScene.tsx` |
| risk | boundary | `scenes/RiskScene.tsx` |
| watchpoint | timeline | `scenes/WatchpointScene.tsx` |
| cta | checklist | `scenes/CtaScene.tsx` |

## Cấu trúc
```
src/
  index.ts            # registerRoot
  Root.tsx            # Composition + tự tính duration
  Video.tsx           # ghép 8 scene theo timeline
  types.ts            # schema VideoScript (khớp 4o-mini)
  theme.ts            # ENGINE biến hoá palette/variant
  fonts.ts            # Playfair / Cinzel / Plus Jakarta Sans
  lib/                # hash, parse số, timing
  components/         # Background, GlassCard, Brand, Reveal, SceneShell, KeyStat
  scenes/             # 8 scene
  data/example.json   # script mẫu chạy ngay
```
