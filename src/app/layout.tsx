import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    template: "%s | Faithful — Trung Tín",
    default: "Faithful — Trung Tín | Đọc Kinh Thánh & Đồng Hành Cùng Chúa Mỗi Ngày",
  },
  description:
    "Faithful — Trung Tín là không gian tĩnh nguyện và học Kinh Thánh cá nhân giúp bạn sống trung tín, bền đỗ, trông cậy và nương tựa nơi Đức Chúa Trời — Đấng che chở, quyền năng, an ủi, tâm vấn và hướng dẫn mỗi ngày.",
  keywords: [
    "Faithful",
    "Trung Tín",
    "Kinh Thánh",
    "Đọc Kinh Thánh offline",
    "Nhật ký thuộc linh",
    "Tĩnh nguyện hằng ngày",
    "Lời Chúa",
    "Cơ Đốc Giáo",
    "Thánh Ca",
    "Faithful iOS",
  ],
  authors: [{ name: "Faithful — Trung Tín" }],
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://faithful.roncodes.site",
    siteName: "Faithful — Trung Tín",
    title: "Faithful — Trung Tín | Trung Tín Mỗi Ngày, Bền Đỗ Trong Ơn Chúa",
    description:
      "Ứng dụng Kinh Thánh và Nhật ký thuộc linh cá nhân 100% offline. Trông cậy, nương tựa và bước đi dưới sự che chở, quyền năng, an ủi và hướng dẫn của Chúa.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Faithful — Trung Tín | Đọc Kinh Thánh & Nhật Ký Thuộc Linh",
    description:
      "Trung tín mỗi ngày, bền đỗ trong Lời Chúa. Cài đặt iOS offline hoặc trải nghiệm trên web.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="antialiased scroll-smooth">
      <body className="min-h-screen bg-background text-foreground font-body">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
