import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt =
  "Tuyên Ngôn & Chính Sách Phi Thương Mại — Faithful — Trung Tín";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function PoliciesOpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "TUYÊN NGÔN & CHÍNH SÁCH MINH BẠCH",
    title: "Cam kết 100% Phi thương mại & Miễn phí trọn đời",
    subtitle:
      "Phục vụ cộng đồng tín hữu và Hội Thánh trong việc đọc Kinh Thánh và tĩnh nguyện hằng ngày — không quảng cáo, không thu phí, không kinh doanh dữ liệu.",
    badge: "PHI THƯƠNG MẠI · MINH BẠCH",
    highlights: ["Miễn phí trọn đời", "Không quảng cáo", "Không bán dữ liệu"],
    pathSuffix: "/policies",
  });
}
