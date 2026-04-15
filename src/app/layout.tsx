import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopHeader } from "@/components/layout/TopHeader";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Trung Tín - Thờ phượng và học Kinh Thánh mỗi ngày",
  description: "Ứng dụng thờ phượng và học Kinh Thánh mỗi ngày. Cầu nguyện, ghi chú, chia sẻ và kết nối với cộng đồng Cơ Đốc",
  icons: {
    icon: "/favicon.ico",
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
