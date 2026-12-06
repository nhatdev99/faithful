import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ghi chú Lời Chúa",
  description:
    "Lưu giữ những bài giảng, cảm nhận và suy ngẫm về Lời Chúa. Công cụ ghi chú Kinh Thánh cá nhân giúp bạn tăng trưởng linh quy mỗi ngày.",
  keywords: ["ghi chú Kinh Thánh", "suy ngẫm Lời Chúa", "ghi chú bài giảng", "linh quy"],
};

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
