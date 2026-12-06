import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bài Giảng & Chia Sẻ",
  description:
    "Kho lưu trữ các bài giảng và chia sẻ thuộc linh. Học hỏi và tăng trưởng trong đức tin thông qua các bài giảng được tuyển chọn.",
  keywords: ["bài giảng", "chia sẻ đức tin", "học Lời Chúa", "tăng trưởng tâm linh"],
};

export default function SermonsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
