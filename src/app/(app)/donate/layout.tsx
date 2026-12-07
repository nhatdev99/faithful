import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hỗ trợ hạ tầng dự án",
  description:
    "Thông tin hỗ trợ tự nguyện chi phí máy chủ và tên miền cho dự án cộng đồng phi thương mại Faithful — Trung Tín. Hoàn toàn không bắt buộc.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DonateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
