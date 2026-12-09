import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Heart,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { InviteCopyBox } from "@/components/invite/InviteCopyBox";
import { QrCodeSvg } from "@/components/invite/QrCodeSvg";
import {
  buildInviteShareUrl,
  isValidInviteCode,
  normalizeInviteCode,
} from "@/lib/invite-code";
import {
  GITHUB_RELEASES_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";

interface InviteCodePageProps {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({
  params,
}: InviteCodePageProps): Promise<Metadata> {
  const { code: rawCode } = await params;
  const decoded = decodeURIComponent(rawCode || "");
  const normalized = normalizeInviteCode(decoded);
  const valid = Boolean(normalized && isValidInviteCode(normalized));

  const title = valid
    ? `Lời mời đồng hành (${normalized}) — Nhận +1 Khiên Ân Điển`
    : "Lời mời cùng đọc Kinh Thánh | Faithful — Trung Tín";
  const description = valid
    ? `Bạn nhận được lời mời tải ứng dụng Kinh Thánh 100% offline Faithful — Trung Tín. Nhập mã mời ${normalized} (không bắt buộc) sau khi cài đặt để nhận +1 Khiên Ân Điển dự phòng giữ chuỗi đọc Lời Chúa.`
    : "Tải ứng dụng Kinh Thánh & Nhật ký thuộc linh 100% offline, miễn phí trọn đời và phi thương mại Faithful — Trung Tín.";
  const canonicalPath = valid ? `/invite/${normalized}` : "/invite";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}

export default async function InviteCodePage({ params }: InviteCodePageProps) {
  const { code: rawCode } = await params;
  const decoded = decodeURIComponent(rawCode || "");
  const normalized = normalizeInviteCode(decoded);
  const isValid = Boolean(normalized && isValidInviteCode(normalized));
  const shareUrl = isValid && normalized ? buildInviteShareUrl(normalized) : null;

  return (
    <div className="min-h-screen bg-[#f6f6ea] text-[#1b1d0e]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#c6c5d5]/45 bg-[#f6f6ea]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[#00003c] transition-colors hover:text-[#7d5912]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Trang chủ</span>
            <span className="hidden sm:inline">Trang giới thiệu Faithful</span>
          </Link>

          <Link
            href="/install"
            className="whitespace-nowrap rounded-full border border-[#c6c5d5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00003c] transition-colors hover:bg-[#efefd7]"
          >
            Hướng dẫn cài đặt
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Main Sanctuary Invite Card */}
        <section className="overflow-hidden rounded-3xl border border-[#c6c5d5]/70 bg-white shadow-sm">
          {/* Deep Sanctuary Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#060b29] via-[#0c154a] to-[#16236b] px-6 py-8 text-[#f6f6ea] sm:px-10 sm:py-10">
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#e9c176]/15 blur-3xl" />

            <div className="relative flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e9c176]/45 bg-[#e9c176]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fae2aa]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Lời mời đồng hành cùng Lời Chúa</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#e7e8f4]">
                <Heart className="h-3 w-3 text-[#e9c176]" />
                <span>100% Miễn phí · Phi thương mại · Offline</span>
              </span>
            </div>

            <h1 className="relative mt-5 font-headline text-3xl font-bold leading-tight text-white sm:text-4xl">
              Cùng sống trung tín mỗi ngày với Faithful — Trung Tín
            </h1>
            <p className="relative mt-3 max-w-2xl text-sm leading-7 text-[#d5d8ee] sm:text-base">
              Một người bạn đã gửi tặng bạn lời mời đọc Kinh Thánh Truyền Thống
              1925 (trọn bộ 66 sách 100% offline), viết nhật ký cảm tạ và giữ kỷ
              luật tĩnh nguyện mỗi ngày.
            </p>
          </div>

          <div className="space-y-7 p-6 sm:p-10">
            {/* Reward Callout */}
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#a8812f]/30 bg-[#fbf7e8] p-4 sm:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00003c] text-[#e9c176]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-headline text-lg font-bold text-[#00003c]">
                  Quà tặng chào mừng: +1 Khiên Ân Điển dự phòng
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#464653]">
                  Sau khi cài đặt ứng dụng, bạn có thể nhập mã mời hoặc quét mã
                  QR bên dưới để nhận ngay{" "}
                  <strong className="text-[#7d5912]">
                    +1 Khiên Ân Điển dự phòng
                  </strong>{" "}
                  — tự động bảo vệ chuỗi ngày đọc Kinh Thánh khi bạn lỡ bận đột
                  xuất 1 hôm. <em>Không có mã mời vẫn dùng trọn vẹn miễn phí.</em>
                </p>
              </div>
            </div>

            {/* Valid Invite Code + QR Card OR Gentle Fallback */}
            {isValid && normalized && shareUrl ? (
              <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="space-y-3">
                  <InviteCopyBox code={normalized} />
                  <p className="text-xs leading-5 text-[#5b5c69]">
                    Mã xác thực hoàn toàn offline ngay trên thiết bị của bạn —
                    không cần tạo tài khoản hay đăng nhập.
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#c6c5d5]/70 bg-[#fbfbf3] p-4 text-center">
                  <QrCodeSvg
                    value={shareUrl}
                    size={152}
                    className="rounded-xl shadow-xs"
                  />
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5b5c69]">
                    <QrCode className="h-3.5 w-3.5 text-[#7d5912]" />
                    <span>Quét trong ứng dụng Trung Tín</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#c6c5d5]/70 bg-[#f6f6ea] p-4 text-sm leading-6 text-[#464653]">
                Đường dẫn này chưa có mã mời hợp lệ, nhưng bạn vẫn có thể tải và
                trải nghiệm trọn vẹn ứng dụng{" "}
                <strong className="text-[#00003c]">Trung Tín</strong> hoàn toàn
                miễn phí (không bắt buộc nhập mã mời).
              </div>
            )}

            {/* Single Primary Download CTA + Subtle Install Guide Link */}
            <div className="flex flex-col items-stretch gap-3 border-t border-[#e5e4d4] pt-6 sm:items-start">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#00003c] px-7 py-4 text-base font-bold text-white shadow-md transition-all hover:bg-[#14145c] active:scale-[0.99] sm:w-auto"
              >
                <Download className="h-5 w-5 text-[#e9c176]" />
                <span>Tải xuống ứng dụng</span>
              </a>

              <Link
                href="/install"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7d5912] transition-colors hover:text-[#00003c]"
              >
                <span>
                  Xem hướng dẫn cài đặt trên iPhone / iPad (.ipa) từng bước
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3 Clear Steps */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "Bước 1",
              title: "Tải & cài ứng dụng",
              desc: "Bấm nút Tải xuống ứng dụng để tải bản phát hành mới nhất (.ipa) và cài lên iPhone/iPad theo hướng dẫn.",
            },
            {
              step: "Bước 2",
              title: "Mở app & nhập mã (tùy chọn)",
              desc: "Ở bước cuối lời chào đầu tiên — hoặc bất cứ lúc nào trong mục Cá nhân — dán mã mời hoặc bấm Quét QR.",
            },
            {
              step: "Bước 3",
              title: "Nhận +1 Khiên Ân Điển",
              desc: "Khiên dự phòng cộng ngay vào thiết bị (100% offline), sẵn sàng nối cầu bảo vệ chuỗi đọc Kinh Thánh của bạn.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#c6c5d5]/60 bg-white/90 p-5"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#7d5912]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {item.step}
              </span>
              <h3 className="mt-2 font-headline text-base font-bold text-[#00003c]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-[#464653]">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Scripture Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#c6c5d5]/50 pt-6 text-center text-xs text-[#5b5c69] sm:flex-row sm:text-left">
          <div className="inline-flex items-center gap-2 font-medium text-[#00003c]">
            <BookOpen className="h-4 w-4 text-[#7d5912]" />
            <span>
              “Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.” —
              Thi Thiên 119:105
            </span>
          </div>
          <Link
            href="/policies"
            className="font-semibold text-[#7d5912] hover:underline"
          >
            Cam kết phi thương mại &amp; riêng tư
          </Link>
        </footer>
      </main>
    </div>
  );
}
