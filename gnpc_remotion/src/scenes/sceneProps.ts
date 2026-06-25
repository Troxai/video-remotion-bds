import type { Segment, VideoScript } from "../types";
import type { Palette, Variant } from "../theme";

export interface SceneProps {
  segment: Segment;
  script: VideoScript;
  palette: Palette;
  variant: Variant;
}

export const SECTION_KICKER: Record<string, string> = {
  hook: "Số liệu đáng chú ý",
  context: "Bối cảnh",
  facts: "Dữ kiện",
  mechanism: "Cơ chế phía sau",
  impact: "Tác động",
  risk: "Rủi ro",
  watchpoint: "Điều cần theo dõi",
  cta: "Góc nhìn đa chiều",
};
