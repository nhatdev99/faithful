import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ủng hộ dự án",
  description:
    "Đồng hành cùng sứ mạng lan tỏa Lời Chúa thông qua ứng dụng Trung Tín. Sự hỗ trợ của quý vị giúp chúng tôi duy trì và phát triển nền tảng này.",
  keywords: ["ủng hộ Trung Tín", "quyên góp", "sứ vụ Cơ Đốc", "đóng góp"],
};

export default function DonateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
