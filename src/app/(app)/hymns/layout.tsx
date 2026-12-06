import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thánh Ca Cơ Đốc",
  description:
    "Tuyển tập các bài hát Thánh Ca tôn vinh Chúa. Hát và thờ phượng Chúa mỗi ngày với kho dữ liệu bài hát phong phú trên Trung Tín.",
  keywords: ["Thánh Ca", "hát tôn vinh", "thờ phượng", "nhạc Cơ Đốc"],
};

export default function HymnsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
