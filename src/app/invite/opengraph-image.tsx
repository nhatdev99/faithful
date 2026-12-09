import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt =
  "Lời mời tải ứng dụng Kinh Thánh 100% Offline Faithful — Trung Tín";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function InviteIndexOpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "LỜI MỜI ĐỒNG HÀNH CÙNG LỜI CHÚA",
    title: "Tải Faithful — Trung Tín & nhận +1 Khiên Ân Điển",
    subtitle:
      "Ứng dụng Kinh Thánh 66 sách Truyền Thống 1925 & Nhật ký thuộc linh 100% offline, miễn phí trọn đời và phi thương mại.",
    badge: "MIỄN PHÍ 100% · PHI THƯƠNG MẠI",
    highlights: ["100% Offline", "Không quảng cáo", "+1 Khiên dự phòng"],
    pathSuffix: "/invite",
  });
}
