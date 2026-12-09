import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  GITHUB_RELEASES_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Lời mời tải ứng dụng Kinh Thánh 100% Offline",
  description:
    "Tải xuống ứng dụng Kinh Thánh & Nhật ký thuộc linh 100% offline, miễn phí trọn đời và phi thương mại Faithful — Trung Tín cho iPhone / iPad.",
  alternates: {
    canonical: "/invite",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/invite`,
    siteName: SITE_NAME,
    title: `Lời mời đồng hành | ${SITE_NAME}`,
    description:
      "Tải ứng dụng Kinh Thánh 66 sách Truyền Thống 1925 chạy 100% offline, miễn phí trọn đời và phi thương mại.",
  },
  twitter: {
    card: "summary_large_image",
    title: `Lời mời đồng hành | ${SITE_NAME}`,
    description:
      "Tải ứng dụng Kinh Thánh & Nhật ký thuộc linh 100% offline, miễn phí trọn đời cho iPhone & iPad.",
  },
};

export default function InviteIndexPage() {
  return (
    <div className="min-h-screen bg-[#f6f6ea] text-[#1b1d0e]">
      <header className="sticky top-0 z-40 border-b border-[#c6c5d5]/45 bg-[#f6f6ea]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[#00003c] transition-colors hover:text-[#7d5912]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Trang giới thiệu Faithful</span>
          </Link>

          <Link
            href="/install"
            className="whitespace-nowrap rounded-full border border-[#c6c5d5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00003c] hover:bg-[#efefd7]"
          >
            Hướng dẫn cài đặt
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <section className="overflow-hidden rounded-3xl border border-[#c6c5d5]/70 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-[#060b29] via-[#0c154a] to-[#16236b] px-6 py-8 text-[#f6f6ea] sm:px-10 sm:py-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e9c176]/45 bg-[#e9c176]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fae2aa]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Faithful — Trung Tín</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#e7e8f4]">
                <Heart className="h-3 w-3 text-[#e9c176]" />
                <span>Miễn phí · Phi thương mại · Offline</span>
              </span>
            </div>

            <h1 className="mt-5 font-headline text-3xl font-bold leading-tight text-white sm:text-4xl">
              Tải ứng dụng Kinh Thánh &amp; Nhật ký thuộc linh 100% Offline
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#d5d8ee] sm:text-base">
              Đọc trọn bộ 66 sách Kinh Thánh Truyền Thống 1925 không cần mạng,
              lưu câu gốc, chép bài giảng và giữ chuỗi đọc Lời Chúa mỗi ngày.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-10">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#a8812f]/30 bg-[#fbf7e8] p-4 sm:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00003c] text-[#e9c176]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="text-sm leading-6 text-[#464653]">
                Nếu bạn nhận được <strong className="text-[#00003c]">Mã mời (TT-XXXX-YY)</strong>{" "}
                hoặc <strong className="text-[#00003c]">Mã QR</strong> từ bạn bè, hãy
                nhập hoặc quét ngay trong ứng dụng sau khi cài đặt để nhận{" "}
                <strong className="text-[#7d5912]">+1 Khiên Ân Điển dự phòng</strong>.{" "}
                Nếu không có mã, bạn vẫn có thể bỏ qua và dùng trọn vẹn miễn phí.
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:items-start">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#00003c] px-7 py-4 text-base font-bold text-white shadow-md transition-all hover:bg-[#14145c] sm:w-auto"
              >
                <Download className="h-5 w-5 text-[#e9c176]" />
                <span>Tải xuống ứng dụng</span>
              </a>

              <Link
                href="/install"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7d5912] hover:text-[#00003c]"
              >
                <span>Xem hướng dẫn cài đặt trên iPhone / iPad (.ipa)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
