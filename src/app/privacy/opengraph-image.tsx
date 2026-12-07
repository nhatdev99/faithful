import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt = "Chính Sách Quyền Riêng Tư — Faithful — Trung Tín";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function PrivacyOpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "CHÍNH SÁCH QUYỀN RIÊNG TƯ",
    title: "Dữ liệu thuộc linh của bạn hoàn toàn thuộc về bạn",
    subtitle:
      "Ứng dụng di động lưu 100% cục bộ trên máy, không cần tài khoản, không theo dõi quảng cáo và hỗ trợ sao lưu JSON chủ động.",
    badge: "RIÊNG TƯ 100% · OFFLINE",
    highlights: ["Lưu SQLite trên máy", "Không pixel quảng cáo", "Sao lưu JSON chủ động"],
    pathSuffix: "/privacy",
  });
}
