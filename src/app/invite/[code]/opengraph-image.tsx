import { isValidInviteCode, normalizeInviteCode } from "@/lib/invite-code";
import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt =
  "Lời mời đồng hành cùng Faithful — Trung Tín (+1 Khiên Ân Điển dự phòng)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function InviteCodeOpenGraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const decoded = decodeURIComponent(rawCode || "");
  const normalized = normalizeInviteCode(decoded);
  const valid = Boolean(normalized && isValidInviteCode(normalized));

  return renderFaithfulOgImage({
    eyebrow: valid
      ? `LỜI MỜI ĐỒNG HÀNH · MÃ ${normalized}`
      : "LỜI MỜI ĐỒNG HÀNH CÙNG LỜI CHÚA",
    title: valid
      ? "Cùng đọc Kinh Thánh & nhận +1 Khiên Ân Điển dự phòng"
      : "Tải Faithful — Trung Tín (Kinh Thánh 100% Offline)",
    subtitle: valid
      ? `Tải ứng dụng Kinh Thánh 100% offline, miễn phí & phi thương mại. Nhập mã ${normalized} (không bắt buộc) sau khi cài đặt để nhận ngay +1 Khiên giữ chuỗi đọc Lời Chúa.`
      : "Ứng dụng Kinh Thánh 66 sách Truyền Thống 1925 & Nhật ký thuộc linh 100% offline, miễn phí trọn đời và phi thương mại.",
    badge: "+1 KHIÊN ÂN ĐIỂN · MIỄN PHÍ 100%",
    highlights: ["100% Offline", "Phi thương mại", "Quét QR / Nhập mã 1 chạm"],
    pathSuffix: valid ? `/invite/${normalized}` : "/invite",
  });
}
