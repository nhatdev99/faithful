import { SermonCoverPresetId } from "../types";

export interface SermonCoverPreset {
  id: SermonCoverPresetId;
  name: string;
  subtitle: string;
  colors: readonly [string, string, string];
  accentColor: string;
  textColor: string;
}

export const SERMON_COVER_PRESETS: SermonCoverPreset[] = [
  {
    id: "dawn_grace",
    name: "Bình minh ân điển",
    subtitle: "Ánh sáng mới mỗi buổi sáng",
    colors: ["#141a46", "#3d3556", "#b98939"],
    accentColor: "#f2d28b",
    textColor: "#ffffff",
  },
  {
    id: "midnight_sanctuary",
    name: "Đêm tĩnh nguyện",
    subtitle: "An nghỉ sâu lắng nơi Chúa",
    colors: ["#060926", "#101a52", "#26336d"],
    accentColor: "#e6c373",
    textColor: "#ffffff",
  },
  {
    id: "warm_parchment",
    name: "Trang sách cổ",
    subtitle: "Mộc mạc và gần gũi",
    colors: ["#684c28", "#8d6a38", "#c29c5c"],
    accentColor: "#fdf4df",
    textColor: "#ffffff",
  },
  {
    id: "olive_garden",
    name: "Vườn Ô-liu",
    subtitle: "Bình an và sức mới",
    colors: ["#1e3522", "#315335", "#5a7c4b"],
    accentColor: "#e8dc9d",
    textColor: "#ffffff",
  },
  {
    id: "golden_chapel",
    name: "Ánh vàng Hội Thánh",
    subtitle: "Ấm áp trong sự thông công",
    colors: ["#3b2514", "#6b4319", "#a8792c"],
    accentColor: "#f8dfb0",
    textColor: "#ffffff",
  },
  {
    id: "living_waters",
    name: "Dòng nước hằng sống",
    subtitle: "Tươi mới tâm linh mỗi ngày",
    colors: ["#102a43", "#1d4e6b", "#397a91"],
    accentColor: "#d9ecf5",
    textColor: "#ffffff",
  },
];

export function getSermonCoverPreset(
  id: SermonCoverPresetId | null | undefined
): SermonCoverPreset | null {
  if (!id) return null;
  return SERMON_COVER_PRESETS.find((item) => item.id === id) ?? null;
}

export interface SermonTemplate {
  id: string;
  name: string;
  description: string;
  html: string;
}

export const SERMON_TEMPLATES: SermonTemplate[] = [
  {
    id: "sunday_notes",
    name: "Ghi chép bài giảng Chúa Nhật",
    description: "Thông điệp trọng tâm, 3 ý chính, câu chạm lòng và bước ứng dụng",
    html:
      "<h2>Thông điệp trọng tâm</h2>" +
      "<p>Điều Chúa muốn nhắc nhở tôi qua bài giảng hôm nay...</p>" +
      "<h2>Những điểm cốt lõi</h2>" +
      "<ol><li><b>Điểm 1:</b> </li><li><b>Điểm 2:</b> </li><li><b>Điểm 3:</b> </li></ol>" +
      "<h2>Câu nói hoặc câu Kinh Thánh chạm lòng</h2>" +
      "<blockquote><p>Ghi lại lời khích lệ hoặc câu Kinh Thánh đáng nhớ...</p></blockquote>" +
      "<h2>Bước ứng dụng trong tuần này</h2>" +
      '<ul data-type="checkbox"><li>Áp dụng cụ thể trong gia đình / công việc</li><li>Dành thì giờ cầu nguyện đáp ứng lời Chúa</li></ul>',
  },
  {
    id: "soap_devotion",
    name: "Suy ngẫm S.O.A.P",
    description: "Kinh Thánh · Quan sát · Ứng dụng · Cầu nguyện",
    html:
      "<h2>1. Kinh Thánh (Scripture)</h2>" +
      "<blockquote><p>Chép hoặc chèn phân đoạn Kinh Thánh hôm nay...</p></blockquote>" +
      "<h2>2. Quan sát (Observation)</h2>" +
      "<p>Phân đoạn này bày tỏ điều gì về bản tính Đức Chúa Trời và con người?</p>" +
      "<h2>3. Ứng dụng (Application)</h2>" +
      '<ul data-type="checkbox"><li>Một thói quen hoặc thái độ tôi cần thay đổi hôm nay</li></ul>' +
      "<h2>4. Lời cầu nguyện (Prayer)</h2>" +
      "<p><i>Lạy Chúa, cảm tạ Ngài vì...</i></p>",
  },
  {
    id: "three_points",
    name: "Dàn ý 3 luận điểm",
    description: "Cấu trúc mạch lạc để chuẩn bị bài chia sẻ hoặc bài giảng",
    html:
      "<h2>Dẫn nhập</h2>" +
      "<p>Đặt vấn đề gần gũi và giới thiệu phân đoạn nền tảng...</p>" +
      "<h2>I. Luận điểm thứ nhất</h2>" +
      "<p>Giải thích ý nghĩa và dẫn chứng Kinh Thánh...</p>" +
      "<h2>II. Luận điểm thứ hai</h2>" +
      "<p>Đào sâu và minh họa thực tế trong đời sống...</p>" +
      "<h2>III. Luận điểm thứ ba</h2>" +
      "<p>Hướng tới hy vọng, ân điển và sự biến đổi trong Đấng Christ...</p>" +
      "<h2>Kết luận &amp; Kêu gọi</h2>" +
      "<blockquote><p>Đúc kết một câu nhớ lâu cho người nghe...</p></blockquote>",
  },
  {
    id: "expository",
    name: "Giải kinh theo phân đoạn",
    description: "Bối cảnh lịch sử, phân tích từng phần, chân lý vĩnh cửu và thực hành",
    html:
      "<h2>Bối cảnh phân đoạn</h2>" +
      "<p>Ai viết, viết cho ai và trong hoàn cảnh nào?</p>" +
      "<h2>Phân tích từng phần</h2>" +
      "<ul><li><b>Phần 1:</b> </li><li><b>Phần 2:</b> </li></ul>" +
      "<h2>Chân lý cốt lõi</h2>" +
      "<blockquote><p>Chân lý không đổi dành cho Hội Thánh ngày nay...</p></blockquote>" +
      "<h2>Thực hành cụ thể</h2>" +
      '<ul data-type="checkbox"><li>Bước đi trung tín đầu tiên cần thực hiện</li></ul>',
  },
];

export interface EditorColorSwatch {
  id: string;
  label: string;
  value: string | null;
  preview: string;
}

export const EDITOR_TEXT_COLORS: EditorColorSwatch[] = [
  { id: "default", label: "Mặc định", value: null, preview: "#1b1d0e" },
  { id: "navy", label: "Xanh đậm", value: "#181d5c", preview: "#181d5c" },
  { id: "gold", label: "Vàng đồng", value: "#8f6514", preview: "#8f6514" },
  { id: "crimson", label: "Đỏ rượu", value: "#9e2a2b", preview: "#9e2a2b" },
  { id: "olive", label: "Xanh ô-liu", value: "#2e5c31", preview: "#2e5c31" },
  { id: "slate", label: "Xám dịu", value: "#525866", preview: "#525866" },
];

export const EDITOR_HIGHLIGHT_COLORS: EditorColorSwatch[] = [
  { id: "none", label: "Không tô", value: null, preview: "transparent" },
  { id: "gold", label: "Vàng ấm", value: "#f6e4b5", preview: "#f6e4b5" },
  { id: "sage", label: "Xanh lá dịu", value: "#dcecd5", preview: "#dcecd5" },
  { id: "sky", label: "Xanh trời nhẹ", value: "#d9eaf8", preview: "#d9eaf8" },
  { id: "rose", label: "Hồng phấn", value: "#f7dce0", preview: "#f7dce0" },
];
