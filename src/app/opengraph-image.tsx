import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt =
  "Faithful — Trung Tín: Ứng dụng Kinh Thánh & Nhật ký thuộc linh 100% offline, phi thương mại";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "SỐNG VỚI LỜI CHÚA MỖI NGÀY",
    title: "Trung tín từng buổi sáng, bền đỗ trong ơn Chúa.",
    subtitle:
      "Ứng dụng Kinh Thánh và Nhật ký thuộc linh cá nhân 100% offline, miễn phí trọn đời, không quảng cáo — dành cho tín hữu và Hội Thánh.",
    badge: "PHI THƯƠNG MẠI · MIỄN PHÍ 100%",
    highlights: ["100% Offline", "Không quảng cáo", "66 sách Kinh Thánh 1925"],
  });
}
