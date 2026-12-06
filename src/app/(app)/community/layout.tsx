import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cộng đồng Tín hữu",
  description:
    "Kết nối với cộng đồng tín hữu Cơ Đốc, chia sẻ niềm tin, yêu thương và cầu thay cho nhau trên nền tảng Trung Tín.",
  keywords: ["Cộng đồng Cơ Đốc", "nhóm thông công", "cầu thay", "chia sẻ niềm tin"],
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
