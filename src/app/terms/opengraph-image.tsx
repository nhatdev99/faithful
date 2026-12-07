import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt = "Điều Khoản Sử Dụng & Bản Quyền — Faithful — Trung Tín";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function TermsOpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "ĐIỀU KHOẢN SỬ DỤNG & BẢN QUYỀN",
    title: "Sử dụng phi thương mại & Tôn trọng bản quyền nội dung",
    subtitle:
      "Quy định sử dụng cho cá nhân, nhóm nhỏ và Hội Thánh; thông tin nguồn Kinh Thánh 1925 và quy trình tiếp nhận phản hồi bản quyền minh bạch.",
    badge: "PHI THƯƠNG MẠI · TÔN TRỌNG BẢN QUYỀN",
    highlights: ["Kinh Thánh 1925", "Cấm khai thác thương mại", "Hỗ trợ gỡ bỏ trong 48h"],
    pathSuffix: "/terms",
  });
}
