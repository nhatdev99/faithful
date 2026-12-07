import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  FolderSync,
  HelpCircle,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { GITHUB_RELEASES_URL } from "@/data/landing-scriptures";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Hướng Dẫn Cài Đặt iOS (.ipa Unsigned)",
  description:
    "Hướng dẫn từng bước cài đặt ứng dụng Kinh Thánh phi thương mại Faithful — Trung Tín bản unsigned .ipa 100% offline từ GitHub Pre-release bằng Sideloadly, SideStore, AltStore hoặc TrollStore.",
  alternates: {
    canonical: "/install",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/install`,
    siteName: SITE_NAME,
    title: "Hướng Dẫn Cài Đặt iOS (.ipa Unsigned) | Faithful — Trung Tín",
    description:
      "Cài đặt ứng dụng Kinh Thánh & tĩnh nguyện 100% offline, miễn phí, phi thương mại trên iPhone/iPad từ GitHub Pre-release.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hướng Dẫn Cài Đặt iOS (.ipa Unsigned) | Faithful — Trung Tín",
    description:
      "Hướng dẫn từng bước cài bản unsigned .ipa 100% offline, miễn phí trọn đời cho iPhone & iPad.",
  },
};

const INSTALL_METHODS = [
  {
    name: "Sideloadly",
    badge: "Nhanh nhất cho người mới",
    platform: "Windows & macOS",
    renewal: "Gia hạn mỗi 7 ngày (Apple ID thường)",
    icon: Laptop,
    steps: [
      "Tải và cài đặt Sideloadly (kèm iTunes & iCloud bản non-Microsoft Store nếu dùng Windows).",
      "Cắm iPhone vào máy tính bằng cáp USB và bấm Tin cậy máy tính này trên iPhone.",
      "Kéo thả tệp TrungTin-*-unsigned.ipa vào ô IPA trên Sideloadly.",
      "Nhập Apple ID của bạn (có thể dùng Apple ID phụ) rồi bấm Start để ký và cài lên iPhone.",
    ],
  },
  {
    name: "SideStore",
    badge: "Khuyên dùng lâu dài",
    platform: "Gia hạn không dây ngay trên iPhone",
    renewal: "1 chạm gia hạn trên iPhone qua Wi-Fi",
    icon: RefreshCw,
    steps: [
      "Cài SideStore lần đầu trên iPhone (theo hướng dẫn sidestore.io) kèm tệp pairing của máy.",
      "Mở trình duyệt Safari trên iPhone và tải trực tiếp tệp TrungTin-*-unsigned.ipa từ GitHub Releases.",
      "Mở SideStore → mục My Apps → chạm nút + ở góc trên và chọn tệp .ipa vừa tải.",
      "Sau khi cài xong, mỗi tuần bạn chỉ cần mở SideStore khi kết nối Wi-Fi & StosVPN/WireGuard để bấm Refresh mà không cần máy tính.",
    ],
  },
  {
    name: "AltStore",
    badge: "Ổn định & phổ biến",
    platform: "Windows & macOS + iPhone",
    renewal: "Tự gia hạn khi chung Wi-Fi với máy tính",
    icon: Smartphone,
    steps: [
      "Cài AltServer trên máy tính và cài AltStore lên iPhone.",
      "Tải tệp TrungTin-*-unsigned.ipa về thư mục Tệp (Files) trên iPhone.",
      "Mở AltStore trên iPhone → My Apps → bấm dấu + → chọn tệp .ipa.",
      "Giữ AltServer chạy trên máy tính cùng mạng Wi-Fi để AltStore tự động gia hạn chứng chỉ định kỳ.",
    ],
  },
  {
    name: "TrollStore",
    badge: "Vĩnh viễn (không hết hạn 7 ngày)",
    platform: "iOS 14.0 – 16.6.1 / 17.0 tương thích",
    renewal: "Cài 1 lần dùng vĩnh viễn",
    icon: ShieldCheck,
    steps: [
      "Chỉ áp dụng cho thiết bị iOS thuộc danh sách hỗ trợ TrollStore.",
      "Tải tệp TrungTin-*-unsigned.ipa trên iPhone.",
      "Mở tệp .ipa bằng nút Chia sẻ → chọn TrollStore → bấm Install.",
      "Ứng dụng được ký vĩnh viễn trên thiết bị, không bị giới hạn 7 ngày hay giới hạn 3 ứng dụng.",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Vì sao bản .ipa hiện tại là unsigned (chưa ký)?",
    a: "Trong giai đoạn phát hành sớm (Pre-release), tệp .ipa được GitHub Actions biên dịch hoàn chỉnh ở chế độ Release (đã nhúng sẵn toàn bộ cơ sở dữ liệu Kinh Thánh 66 sách offline và phông chữ) nhưng chưa ký bằng chứng chỉ App Store. Công cụ sideload (Sideloadly, SideStore, AltStore) sẽ tự ký bằng chính Apple ID của bạn ngay trước khi cài lên iPhone.",
  },
  {
    q: "Mở app bị báo “Nhà phát triển không được tin cậy” (Untrusted Developer)?",
    a: "Trên iPhone, vào Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị → chạm vào tài khoản Apple ID của bạn dưới mục Ứng dụng Nhà phát triển → bấm Tin cậy → xác nhận Tin cậy.",
  },
  {
    q: "Không thấy mục Chế độ Nhà phát triển (Developer Mode) trên iOS 18 – 26?",
    a: "Apple ẩn mục này cho đến khi thiết bị nhận lần cài app phát triển đầu tiên. Hãy thực hiện cài tệp .ipa qua Sideloadly / AltStore / SideStore trước, sau đó vào Cài đặt → Quyền riêng tư & Bảo mật → kéo xuống cuối trang bật Chế độ Nhà phát triển và khởi động lại iPhone.",
  },
  {
    q: "Hết hạn 7 ngày (Free Apple ID) có bị mất ghi chú hay nhật ký không?",
    a: "Không mất dữ liệu nếu bạn chỉ cài đè (hoặc bấm Refresh trong SideStore/AltStore) mà KHÔNG xóa ứng dụng cũ. Tuy nhiên, hãy luôn tạo tệp sao lưu JSON định kỳ trong mục Cá nhân → Sao lưu & Khôi phục để an tâm tuyệt đối.",
  },
  {
    q: "Bị báo lỗi giới hạn 3 ứng dụng khi sideload?",
    a: "Apple ID miễn phí giới hạn tối đa 3 ứng dụng sideload hoạt động cùng lúc (tính cả AltStore/SideStore). Hãy tạm tắt (Deactivate) một ứng dụng khác trong AltStore/SideStore hoặc dùng Apple ID phụ riêng cho Sideloadly.",
  },
];

export default function InstallIpaPage() {
  return (
    <div className="min-h-screen bg-[#f6f6ea] text-[#1b1d0e]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#c6c5d5]/45 bg-[#f6f6ea]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[#00003c] transition-colors hover:text-[#7d5912]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Trang chủ</span>
            <span className="hidden sm:inline">Trang giới thiệu Faithful</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/app"
              className="whitespace-nowrap rounded-full border border-[#c6c5d5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00003c] hover:bg-[#efefd7]"
            >
              Bản Web
            </Link>
            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00003c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#14145c]"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-[#e9c176]" />
              <span>Tải .ipa</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Intro Header */}
        <div className="rounded-3xl border border-[#c6c5d5]/70 bg-white p-7 shadow-sm sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f5f5dc] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7d5912]">
            <Smartphone className="h-3.5 w-3.5" />
            <span>iOS Pre-release • Unsigned .ipa</span>
          </div>

          <h1 className="mt-4 font-headline text-3xl font-bold leading-tight text-[#00003c] sm:text-4xl">
            Hướng dẫn cài đặt Faithful — Trung Tín trên iPhone / iPad
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#464653] sm:text-base">
            Ứng dụng di động <strong>Trung Tín</strong> chạy{" "}
            <strong>100% offline</strong> (đã nhúng trọn bộ 66 sách Kinh Thánh
            Tiếng Việt Bản Truyền Thống 1925). Bản cài đặt hiện tại được phát
            hành dưới dạng tệp <code>.ipa</code> chưa ký (unsigned) qua GitHub
            Pre-releases.
          </p>

          <div className="mt-6 grid gap-3 rounded-2xl bg-[#f6f6ea] p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="font-bold uppercase tracking-wider text-[#7d5912]">
                Bundle ID
              </span>
              <p className="mt-1 font-mono font-semibold text-[#00003c]">
                com.faithful.trungtin
              </p>
            </div>
            <div>
              <span className="font-bold uppercase tracking-wider text-[#7d5912]">
                Tương thích
              </span>
              <p className="mt-1 font-semibold text-[#00003c]">
                iPhone &amp; iPad (iOS 15.1 – iOS 26)
              </p>
            </div>
            <div>
              <span className="font-bold uppercase tracking-wider text-[#7d5912]">
                Nguồn tải chính thức
              </span>
              <p className="mt-1">
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#00003c] underline decoration-[#a8812f] underline-offset-4 hover:text-[#7d5912]"
                >
                  GitHub Pre-releases (CDN)
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Step 1: Download */}
        <section className="mt-10 rounded-3xl border border-[#c6c5d5]/65 bg-white p-7 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7d5912]">
            Bước 1
          </p>
          <h2 className="mt-2 font-headline text-2xl font-bold text-[#00003c]">
            Tải tệp <code>.ipa</code> bản mới nhất
          </h2>
          <ol className="mt-4 space-y-2.5 text-sm leading-7 text-[#464653]">
            <li>
              1. Mở trang{" "}
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#00003c] underline decoration-[#a8812f] underline-offset-4"
              >
                Releases của dự án Faithful
              </a>{" "}
              và chọn bản <strong>Pre-release</strong> mới nhất (ví dụ{" "}
              <code>Trung Tín iOS Sideload v1.0.0</code>).
            </li>
            <li>
              2. Trong mục <strong>Assets</strong>, bấm tải thẳng tệp có tên dạng{" "}
              <code>TrungTin-v1.0.0-build*-Release-unsigned.ipa</code> (không
              cần giải nén).
            </li>
            <li>
              3. Đối chiếu mã <code>SHA-256</code> ghi trong mô tả bản phát hành
              nếu bạn muốn kiểm tra toàn vẹn tệp.
            </li>
          </ol>
        </section>

        {/* Step 2: 4 Sideload Methods */}
        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7d5912]">
              Bước 2
            </p>
            <h2 className="mt-1.5 font-headline text-2xl font-bold text-[#00003c]">
              Chọn 1 trong 4 cách cài đặt lên iPhone
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {INSTALL_METHODS.map((method) => {
              const Icon = method.icon;
              return (
                <article
                  key={method.name}
                  className="flex flex-col rounded-3xl border border-[#c6c5d5]/65 bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-headline text-xl font-bold text-[#00003c]">
                          {method.name}
                        </h3>
                        <p className="text-xs font-medium text-[#464653]">
                          {method.platform}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#00003c]/8 px-2.5 py-1 text-[11px] font-bold text-[#00003c]">
                      {method.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-[#7d5912]">
                    {method.renewal}
                  </p>

                  <ol className="mt-4 space-y-2 text-sm leading-6 text-[#464653]">
                    {method.steps.map((st, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f5f5dc] text-[11px] font-bold text-[#00003c]">
                          {idx + 1}
                        </span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                </article>
              );
            })}
          </div>
        </section>

        {/* Step 3: Developer Mode & Trust Certificate */}
        <section className="mt-10 rounded-3xl border border-[#c6c5d5]/65 bg-[#00003c] p-7 text-[#f6f6ea] sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e9c176]">
            Bước 3 • Bắt Buộc Trên iOS 16 – iOS 26
          </p>
          <h2 className="mt-2 font-headline text-2xl font-bold text-white">
            Bật Chế độ Nhà phát triển &amp; Tin cậy chứng chỉ
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#e9c176]">
                <CheckCircle2 className="h-4.5 w-4.5" />
                <span>1. Tin cậy chứng chỉ nhà phát triển</span>
              </div>
              <p className="mt-2.5 text-sm leading-6 text-[#d4d5e8]">
                Mở <strong>Cài đặt</strong> → <strong>Cài đặt chung</strong> →{" "}
                <strong>Quản lý VPN &amp; Thiết bị</strong> → chạm vào email
                Apple ID của bạn ở mục <em>Ứng dụng Nhà phát triển</em> → bấm{" "}
                <strong>Tin cậy</strong>.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#e9c176]">
                <CheckCircle2 className="h-4.5 w-4.5" />
                <span>2. Bật Chế độ Nhà phát triển (Developer Mode)</span>
              </div>
              <p className="mt-2.5 text-sm leading-6 text-[#d4d5e8]">
                Mở <strong>Cài đặt</strong> →{" "}
                <strong>Quyền riêng tư &amp; Bảo mật</strong> → kéo xuống cuối
                trang chọn <strong>Chế độ Nhà phát triển</strong> → gạt bật và
                khởi động lại iPhone khi được hỏi.
              </p>
            </div>
          </div>
        </section>

        {/* Step 4: Backup Safety */}
        <section className="mt-10 rounded-3xl border border-[#a8812f]/40 bg-[#f5f5dc]/75 p-7 sm:p-8">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7d5912] shadow-xs">
              <FolderSync className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-headline text-xl font-bold text-[#00003c]">
                Bước 4: Giữ an toàn dữ liệu khi cập nhật bản mới
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#464653]">
                Vì ứng dụng lưu toàn bộ câu gốc, màu đánh dấu, ghi chú, bài
                giảng, lịch sử đọc và nhật ký check-in hoàn toàn cục bộ trên
                iPhone, trước khi nâng cấp bản <code>.ipa</code> mới (hoặc nếu
                đổi Apple ID ký lại), hãy vào tab{" "}
                <strong>Cá nhân → Sao lưu &amp; Khôi phục → Lưu bản sao</strong>{" "}
                để cất tệp JSON vào iCloud Drive / Tệp trên máy. Bạn có thể khôi
                phục lại nguyên vẹn chỉ với 1 chạm (hỗ trợ cả bản sao lưu cũ v1,
                v2 và v3).
              </p>
              <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#7d5912]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Mẹo: Nếu cài đè bằng cùng Apple ID và cùng công cụ sideload,
                  dữ liệu cũ trên iPhone sẽ tự động được giữ nguyên.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-10 rounded-3xl border border-[#c6c5d5]/65 bg-white p-7 sm:p-8">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#7d5912]" />
            <h2 className="font-headline text-2xl font-bold text-[#00003c]">
              Câu hỏi thường gặp
            </h2>
          </div>

          <div className="mt-6 divide-y divide-[#c6c5d5]/50">
            {FAQ_ITEMS.map((item) => (
              <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                <h3 className="font-headline text-base font-bold text-[#00003c]">
                  {item.q}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#464653]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c6c5d5]/60 bg-white px-6 py-5">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-[#7d5912]" />
            <p className="text-sm font-semibold text-[#00003c]">
              Muốn đọc Kinh Thánh ngay trên trình duyệt?
            </p>
          </div>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-full bg-[#00003c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#14145c]"
          >
            <span>Mở bản Web Faithful</span>
          </Link>
        </div>

        {/* Non-Commercial Policy Links */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#c6c5d5]/55 pt-6 text-xs text-[#464653]">
          <p className="font-semibold text-[#00003c]">
            Faithful — Trung Tín • Dự án phi thương mại, miễn phí trọn đời
          </p>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <Link href="/policies" className="hover:text-[#00003c]">
              Chính sách phi thương mại
            </Link>
            <Link href="/privacy" className="hover:text-[#00003c]">
              Quyền riêng tư
            </Link>
            <Link href="/terms" className="hover:text-[#00003c]">
              Điều khoản &amp; Bản quyền
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
