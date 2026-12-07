import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";

export const viewport: Viewport = {
  themeColor: "#00003c",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_NAME,
    template: "%s | Faithful — Trung Tín",
  },
  description: SITE_DESCRIPTION,
  category: "religion",
  keywords: [
    "Faithful",
    "Trung Tín",
    "Kinh Thánh",
    "Đọc Kinh Thánh offline",
    "Ứng dụng Kinh Thánh phi thương mại",
    "Ứng dụng Kinh Thánh miễn phí không quảng cáo",
    "Nhật ký thuộc linh",
    "Tĩnh nguyện hằng ngày",
    "Lời Chúa",
    "Cơ Đốc Giáo",
    "Thánh Ca",
    "Faithful iOS",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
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
