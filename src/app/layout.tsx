import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopHeader } from "@/components/layout/TopHeader";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    template: "%s | Trung Tín",
    default: "Trung Tín - Thờ phượng và Học Kinh Thánh",
  },
  description:
    "Ứng dụng đọc Kinh Thánh, ca hát Thánh Ca, ghi chú bài giảng và kết nối cộng đồng tín hữu Cơ Đốc Giáo tại Việt Nam.",
  keywords: [
    "Kinh Thánh",
    "Trung Tín",
    "Thánh Ca",
    "Lời Chúa",
    "Cầu nguyện",
    "Cơ Đốc Giáo",
    "Học Kinh Thánh",
    "Faithful App",
  ],
  authors: [{ name: "Vo Thanh Nhat" }],
  creator: "Vo Thanh Nhat",
  publisher: "Trung Tín",
  icons: {
    icon: "/faithful.png",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://faithful.roncodes.site",
    siteName: "Trung Tín",
    title: "Trung Tín - Thờ phượng và Học Kinh Thánh",
    description:
      "Nền tảng kỹ thuật số dành cho cộng đồng Cơ Đốc: Đọc Kinh Thánh, ghi chú và kết nối.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trung Tín - Thờ phượng và Học Kinh Thánh",
    description:
      "Ứng dụng đọc Kinh Thánh và cộng đồng Cơ Đốc giáo.",
  },
};

// Manually adding Google Fonts for Material Symbols in layout
const MaterialSymbols = () => (
  <link
    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
    rel="stylesheet"
  />
);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="antialiased">
      <head>
        <MaterialSymbols />
      </head>
      <body className="flex h-screen overflow-hidden bg-surface font-body">
        <Providers>
          <Sidebar />
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <TopHeader />
            <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
              {children}
            </main>
          </div>
          <BottomNav />
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}
