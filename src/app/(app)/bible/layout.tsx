import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đọc Kinh Thánh Trực Tuyến",
  description:
    "Trình đọc Kinh Thánh trực tuyến với nhiều bản dịch. Tra cứu Lời Chúa, đánh dấu và học Kinh Thánh mỗi ngày trên ứng dụng Trung Tín.",
  keywords: ["Kinh Thánh", "đọc Kinh Thánh", "Lời Chúa", "Tra cứu Kinh Thánh"],
};

export default function BibleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
