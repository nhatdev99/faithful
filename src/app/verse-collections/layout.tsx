import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bộ sưu tầm Câu Gốc",
  description:
    "Những câu gốc Kinh Thánh hay và ý nghĩa theo từng chủ đề. Khám phá, lưu giữ và chia sẻ Lời Chúa mỗi ngày.",
  keywords: ["câu gốc", "Kinh Thánh theo chủ đề", "lời hứa của Chúa", "chia sẻ câu gốc"],
};

export default function VerseCollectionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
