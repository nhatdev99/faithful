import type { Metadata } from "next";
import Link from "next/link";
import {
  Anchor,
  ArrowRight,
  Ban,
  BookOpen,
  CalendarDays,
  Compass,
  Download,
  FileText,
  Flame,
  Gift,
  Heart,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { FaithfulLogo } from "@/components/ui/FaithfulLogo";
import {
  CLOSING_BENEDICTION,
  FAITH_WALK_PILLARS,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  GODS_CARE_PILLARS,
  HERO_SCRIPTURES,
} from "@/data/landing-scriptures";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  buildLandingJsonLd,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: {
    absolute: SITE_NAME,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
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

const NON_COMMERCIAL_HIGHLIGHTS = [
  {
    icon: Gift,
    title: "Miễn phí trọn đời",
    desc: "Không bán ứng dụng, không khóa tính năng VIP hay gói trả phí.",
  },
  {
    icon: Ban,
    title: "Không quảng cáo",
    desc: "Không banner, không pop-up làm gián đoạn thì giờ tĩnh nguyện.",
  },
  {
    icon: Lock,
    title: "Không bán dữ liệu",
    desc: "Ứng dụng di động lưu 100% cục bộ trên máy, không theo dõi thương mại.",
  },
  {
    icon: Server,
    title: "Minh bạch cộng đồng",
    desc: "Mọi hỗ trợ hạ tầng (nếu có) hoàn toàn tự nguyện và không đổi đặc quyền.",
  },
] as const;

const WALK_ICONS = [Anchor, Flame, Sun, Shield] as const;
const CARE_ICONS = [ShieldCheck, Sparkles, Heart, Compass] as const;

const APP_FEATURES = [
  {
    icon: BookOpen,
    title: "Kinh Thánh 100% Offline & Tra cứu FTS5",
    description:
      "Trọn bộ 66 sách (1.189 chương) Bản Truyền Thống 1925 lưu cục bộ trên máy. Hỗ trợ chế độ đọc Liền mạch hoặc Từng câu, đánh dấu 5 màu, ghi chú và tra cứu từ khóa tức thì không cần mạng.",
  },
  {
    icon: CalendarDays,
    title: "Nhật Ký Hành Trình & Lịch Nhiệt Cả Năm",
    description:
      "Lưu lại mọi dấu ấn trung tín theo từng ngày trong năm. Chạm vào bất kỳ ô ngày nào trên lịch nhiệt để xem trọn vẹn check-in cảm tạ, các chương đã đọc, câu đánh dấu, ghi chú và bài giảng.",
  },
  {
    icon: Heart,
    title: "Góc Check-in “Hôm Nay Với Chúa”",
    description:
      "Mỗi ngày chọn trạng thái lòng mình (Bình an, Biết ơn, Mệt mỏi, Lo âu, Cần soi sáng) để nhận ngay lời Kinh Thánh an ủi, khích lệ phù hợp và viết một dòng tạ ơn ngắn.",
  },
  {
    icon: Layers,
    title: "Bản Đồ 66 Sách & 9 Cấp Khí Giới",
    description:
      "Theo dõi trực quan số chương đã đọc của từng cuốn Cựu Ước & Tân Ước, 1 chạm nhảy tới chương chưa đọc kế tiếp và đồng hành cùng 9 món Khí giới Đức Chúa Trời (Ê-phê-sô 6:10–18).",
  },
  {
    icon: ShieldCheck,
    title: "Nhắc Nhở Thông Minh & Khiên Ân Điển",
    description:
      "Hỗ trợ nhắc sáng và nhắc tối tự động bỏ qua nếu hôm nay bạn đã đọc xong. Khiên Ân Điển tự nối cầu giữ chuỗi nếu bạn lỡ bận đột xuất 1 ngày (hồi lại sau 14 ngày).",
  },
  {
    icon: ImageIcon,
    title: "Chia Sẻ Ảnh Lời Chúa & 7 Kỳ Lễ Tin Lành",
    description:
      "Tạo thiệp câu Kinh Thánh với trình cắt ảnh riêng nhiều tỷ lệ (1:1, 4:5, 9:16, 3:4, 16:9, Tự do), bật/tắt giao diện mùa lễ ngay khi chia sẻ và 7 sắc thái kỳ lễ Skia GPU trang nhã.",
  },
  {
    icon: History,
    title: "Ký Ức Thành Tín",
    description:
      "Nhẹ nhàng gợi lại những dòng suy ngẫm, lời cầu nguyện và câu Kinh Thánh bạn từng lưu 1 tháng hoặc 1 năm trước để thấy rõ bàn tay thành tín của Chúa qua thời gian.",
  },
  {
    icon: Lock,
    title: "Lưu Bài Giảng Chuẩn Blog & Sao Lưu Riêng Tư",
    description:
      "Lưu giữ bài giảng với trình trình bày trực quan, ảnh bìa riêng, trích dẫn nhiều câu Kinh Thánh cùng lúc (vd: Thi Thiên 4:1–4) và trang đọc dạng blog thoáng mắt. Hoàn toàn riêng tư, không quảng cáo, xuất/nhập tệp sao lưu dễ dàng.",
  },
];

export default function LandingPage() {
  const jsonLd = JSON.stringify(buildLandingJsonLd()).replace(/</g, "\\u003c");

  return (
    <div className="min-h-screen bg-[#f6f6ea] text-[#1b1d0e] selection:bg-[#a8812f]/20 selection:text-[#00003c]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      {/* Sticky Minimal Sanctuary Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#c6c5d5]/45 bg-[#f6f6ea]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <FaithfulLogo
              size={40}
              className="shrink-0 drop-shadow-xs transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-headline text-lg font-bold tracking-tight text-[#00003c]">
                Trung Tín
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7d5912]">
                Faithful
              </span>
            </div>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-7 text-sm font-semibold text-[#464653] md:flex"
          >
            <a
              href="#nen-tang"
              className="transition-colors hover:text-[#00003c]"
            >
              Nền tảng đức tin
            </a>
            <a
              href="#che-cho"
              className="transition-colors hover:text-[#00003c]"
            >
              Sự che chở &amp; An ủi
            </a>
            <a
              href="#tinh-nang"
              className="transition-colors hover:text-[#00003c]"
            >
              Tính năng
            </a>
            <Link
              href="/install"
              className="transition-colors hover:text-[#00003c]"
            >
              Cài đặt iOS
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/app"
              className="hidden rounded-full border border-[#c6c5d5] bg-white/75 px-4 py-2 text-xs font-bold text-[#00003c] transition-colors hover:bg-[#efefd7] sm:inline-flex"
            >
              Mở bản Web
            </Link>
            <Link
              href="/install"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00003c] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#14145c]"
            >
              <Download className="h-3.5 w-3.5 text-[#e9c176]" />
              <span>Tải iOS (.ipa)</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#c6c5d5]/40">
        {/* Subtle parchment radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(168,129,47,0.13),transparent_68%)]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:pb-24 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#a8812f]/35 bg-[#f5f5dc] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d5912]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Faithful — Trung Tín • Sống Với Lời Chúa Mỗi Ngày</span>
              </div>

              <h1 className="mt-6 font-headline text-4xl font-bold leading-[1.18] tracking-tight text-[#00003c] sm:text-5xl lg:text-[3.35rem]">
                Trung tín từng buổi sáng,{" "}
                <span className="text-[#7d5912]">bền đỗ</span> trong sự trông
                cậy nơi Chúa.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#464653] sm:text-lg sm:leading-8">
                <strong>Faithful — Trung Tín</strong> là không gian tĩnh nguyện
                và học Kinh Thánh cá nhân dành cho những tấm lòng muốn bước đi
                cách lặng lẽ mà kiên định với Đức Chúa Trời — học biết{" "}
                <strong className="font-semibold text-[#00003c]">
                  nương tựa trọn vẹn
                </strong>{" "}
                vào Ngài để nếm trải{" "}
                <strong className="font-semibold text-[#00003c]">
                  sự che chở, quyền năng, an ủi, tâm vấn và hướng dẫn
                </strong>{" "}
                của Đấng Thành Tín trong từng chặng đường đời.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/install"
                  className="inline-flex items-center gap-2 rounded-full bg-[#00003c] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#00003c]/15 transition-all hover:bg-[#13135a]"
                >
                  <Download className="h-4 w-4 text-[#e9c176]" />
                  <span>Hướng dẫn cài iOS (.ipa)</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-full border border-[#00003c]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#00003c] transition-colors hover:bg-[#efefd7]"
                >
                  <BookOpen className="h-4 w-4 text-[#a8812f]" />
                  <span>Trải nghiệm bản Web</span>
                </Link>
              </div>

              {/* Quiet trust strip */}
              <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-[#c6c5d5]/60 pt-6">
                <div>
                  <p className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
                    66 Sách
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#464653]">
                    1.189 chương offline
                  </p>
                </div>
                <div>
                  <p className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
                    100% Riêng tư
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#464653]">
                    Lưu cục bộ, không quảng cáo
                  </p>
                </div>
                <div>
                  <p className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
                    Mỗi ngày
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#464653]">
                    Nhật ký &amp; Lịch nhiệt năm
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Right Featured Scripture Card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-[#c6c5d5]/70 bg-white p-7 shadow-xl shadow-[#00003c]/6 sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-1.5 bg-[#a8812f]"
                />
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7d5912]">
                  Lời Hứa Nền Tảng
                </p>

                <blockquote className="mt-4 font-headline text-xl italic leading-9 text-[#00003c] sm:text-[1.42rem] sm:leading-10">
                  “{HERO_SCRIPTURES.lead.text}”
                </blockquote>
                <p className="mt-4 text-sm font-bold text-[#7d5912]">
                  — {HERO_SCRIPTURES.lead.reference}
                </p>

                <div className="my-6 h-px bg-[#c6c5d5]/50" />

                <div className="rounded-2xl bg-[#f5f5dc]/80 p-4.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7d5912]">
                    Đấng Làm Cho Bền Vững
                  </p>
                  <p className="mt-2 font-headline text-sm italic leading-6 text-[#00003c]">
                    “{HERO_SCRIPTURES.anchor.text}”
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#464653]">
                    — {HERO_SCRIPTURES.anchor.reference}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: 4 Pillars of Walking with God */}
      <section id="nen-tang" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7d5912]">
            Bốn Nền Tảng Bước Đi Cùng Chúa
          </p>
          <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-[#00003c] sm:text-4xl">
            Trung tín, bền đỗ, trông cậy và nương tựa trọn vẹn nơi Ngài
          </h2>
          <p className="mt-4 text-base leading-7 text-[#464653]">
            Đời sống đức tin không phải một cuộc chạy nước rút nhất thời, nhưng
            là hành trình từng ngày quay về với Lời Đức Chúa Trời — để đức tin
            được bén rễ sâu và đứng vững trước mọi biến thiên của cuộc sống.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {FAITH_WALK_PILLARS.map((pillar, idx) => {
            const Icon = WALK_ICONS[idx % WALK_ICONS.length];
            return (
              <article
                key={pillar.id}
                className="flex flex-col justify-between rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f5f5dc] text-[#7d5912]">
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#7d5912]">
                        0{idx + 1}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 font-headline text-2xl font-bold text-[#00003c]">
                    {pillar.keyword}
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold text-[#7d5912]">
                    {pillar.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#464653]">
                    {pillar.reflection}
                  </p>

                  {/* Primary Verbatim Quote */}
                  <div className="mt-5 rounded-2xl border-l-[3px] border-[#a8812f] bg-[#f6f6ea] px-4 py-4">
                    <blockquote className="font-headline text-[15px] italic leading-7 text-[#00003c]">
                      “{pillar.primaryVerse.text}”
                    </blockquote>
                    <p className="mt-2 text-xs font-bold text-[#7d5912]">
                      — {pillar.primaryVerse.reference}
                    </p>
                  </div>
                </div>

                {/* Supporting Verses */}
                <div className="mt-4 space-y-3 border-t border-[#c6c5d5]/45 pt-4">
                  {pillar.supportingVerses.map((quote) => (
                    <div key={quote.reference} className="text-xs leading-5.5 text-[#464653]">
                      <span className="font-headline italic text-[#1b1d0e]">
                        “{quote.text}”
                      </span>{" "}
                      <span className="whitespace-nowrap font-bold text-[#7d5912]">
                        ({quote.reference})
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: God's Protection, Power, Comfort, Counsel & Guidance (Royal Navy Sanctuary Band) */}
      <section
        id="che-cho"
        className="relative overflow-hidden bg-[#00003c] text-[#f6f6ea]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(233,193,118,0.14),transparent_48%),radial-gradient(circle_at_85%_85%,rgba(233,193,118,0.1),transparent_45%)]"
        />

        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e9c176]">
              Nơi Nương Náu Trong Đấng Toàn Năng
            </p>
            <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-white sm:text-4xl">
              Sự che chở, quyền năng, an ủi, tâm vấn và hướng dẫn của Chúa
            </h2>
            <p className="mt-4 text-base leading-7 text-[#d4d5e8]">
              Trong mọi mùa của đời sống — lúc bình an cũng như giữa cơn trũng
              tối — Đức Chúa Trời đích thân làm Đấng gìn giữ, Đấng ban sức mới,
              Đấng yên ủi và là Đấng Mưu Luận dẫn dắt con cái Ngài từng bước.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {GODS_CARE_PILLARS.map((pillar, idx) => {
              const Icon = CARE_ICONS[idx % CARE_ICONS.length];
              return (
                <article
                  key={pillar.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#e9c176]/22 bg-white/[0.045] p-6 backdrop-blur-sm sm:p-8"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e9c176]/15 text-[#e9c176]">
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </span>
                      <div>
                        <h3 className="font-headline text-xl font-bold text-white sm:text-2xl">
                          {pillar.keyword}
                        </h3>
                        <p className="text-xs font-semibold text-[#e9c176]">
                          {pillar.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-[#d4d5e8]">
                      {pillar.reflection}
                    </p>

                    {/* Primary Verbatim Quote */}
                    <div className="mt-5 rounded-2xl border-l-[3px] border-[#e9c176] bg-[#09094a]/90 px-4 py-4">
                      <blockquote className="font-headline text-[15px] italic leading-7 text-[#fdfdf5]">
                        “{pillar.primaryVerse.text}”
                      </blockquote>
                      <p className="mt-2 text-xs font-bold text-[#e9c176]">
                        — {pillar.primaryVerse.reference}
                      </p>
                    </div>
                  </div>

                  {/* Supporting Verses */}
                  <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                    {pillar.supportingVerses.map((quote) => (
                      <div
                        key={quote.reference}
                        className="text-xs leading-5.5 text-[#c9cbe0]"
                      >
                        <span className="font-headline italic text-[#f6f6ea]">
                          “{quote.text}”
                        </span>{" "}
                        <span className="whitespace-nowrap font-bold text-[#e9c176]">
                          ({quote.reference})
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Personal Companion App Features */}
      <section
        id="tinh-nang"
        className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7d5912]">
              Thiết Kế Cho Đời Sống Tĩnh Nguyện Cá Nhân
            </p>
            <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-[#00003c] sm:text-4xl">
              Mọi công cụ cần thiết, gọn nhẹ và 100% offline
            </h2>
            <p className="mt-4 text-base leading-7 text-[#464653]">
              Không bảng tin gây xao nhãng, không thông báo ồn ào. Trung Tín tập
              trung giúp bạn đọc Lời Chúa sâu sắc, lưu giữ nhật ký thuộc linh cá
              nhân và duy trì nhịp bước trung tín suốt cả năm.
            </p>
          </div>
          <Link
            href="/install"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#00003c]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#00003c] transition-colors hover:bg-[#efefd7] md:self-auto"
          >
            <span>Xem cách cài lên iPhone</span>
            <ArrowRight className="h-4 w-4 text-[#a8812f]" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {APP_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-[#c6c5d5]/60 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#00003c]">
                  <Icon className="h-5 w-5 text-[#7d5912]" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-headline text-base font-bold leading-snug text-[#00003c]">
                  {feat.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#464653]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Install Unsigned IPA Quick Overview */}
      <section
        id="cai-dat"
        className="border-y border-[#c6c5d5]/50 bg-[#efefd7]/65"
      >
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7d5912]">
                Bản Cài Đặt iOS Pre-release
              </p>
              <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-[#00003c]">
                Cài đặt tệp{" "}
                <code className="rounded-lg bg-white px-2 py-0.5 font-mono text-2xl text-[#7d5912]">
                  .ipa
                </code>{" "}
                unsigned trên iPhone
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#464653]">
                Trong giai đoạn phát hành sớm trước khi lên App Store, mỗi bản
                cập nhật mới của ứng dụng iOS <strong>Trung Tín</strong> được
                đóng gói tự động thành tệp <code>.ipa</code> chưa ký (unsigned)
                trên GitHub Pre-releases để bạn tải trực tiếp và cài đặt an toàn
                bằng công cụ sideload.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/install"
                  className="inline-flex items-center gap-2 rounded-full bg-[#00003c] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#14145c]"
                >
                  <span>Xem hướng dẫn chi tiết</span>
                  <ArrowRight className="h-4 w-4 text-[#e9c176]" />
                </Link>
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#c6c5d5] bg-white px-5 py-3 text-sm font-bold text-[#00003c] transition-colors hover:bg-[#f6f6ea]"
                >
                  <Download className="h-4 w-4 text-[#7d5912]" />
                  <span>GitHub Releases</span>
                </a>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {[
                {
                  step: "Bước 01",
                  title: "Tải tệp .ipa mới nhất",
                  desc: "Mở mục Releases (Pre-release) trên GitHub và tải trực tiếp tệp TrungTin-*-unsigned.ipa qua CDN.",
                },
                {
                  step: "Bước 02",
                  title: "Ký & cài lên iPhone",
                  desc: "Dùng Sideloadly (Windows/macOS), SideStore (gia hạn không dây), AltStore hoặc TrollStore.",
                },
                {
                  step: "Bước 03",
                  title: "Bật Developer Mode",
                  desc: "Bật Chế độ Nhà phát triển & Tin cậy chứng chỉ trong Cài đặt iPhone, rồi mở app dùng 100% offline.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#c6c5d5]/70 bg-white p-5 shadow-xs"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d5912]">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-headline text-base font-bold text-[#00003c]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[#464653]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Non-Commercial Commitment & Transparent Policies */}
      <section
        id="phi-thuong-mai"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-16 sm:px-8"
      >
        <div className="rounded-3xl border border-[#a8812f]/35 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#f5f5dc] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d5912]">
                <HeartHandshake className="h-3.5 w-3.5 shrink-0" />
                <span>Cam Kết Phi Thương Mại</span>
              </div>
              <h2 className="mt-3 font-headline text-2xl font-bold leading-tight text-[#00003c] sm:text-3xl">
                Phục vụ cộng đồng đức tin — Miễn phí trọn đời, minh bạch hoàn
                toàn
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-[#464653]">
                <strong>Faithful — Trung Tín</strong> là dự án Cơ Đốc phi lợi
                nhuận dành cho tín hữu và Hội Thánh, không chèn quảng cáo, không
                thu phí ẩn và không kinh doanh dữ liệu người dùng.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/policies"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00003c] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#14145c]"
              >
                <span>Tuyên ngôn phi thương mại</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#e9c176]" />
              </Link>
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c6c5d5] bg-[#f6f6ea] px-4 py-2.5 text-xs font-bold text-[#00003c] transition-colors hover:bg-[#efefd7]"
              >
                <Lock className="h-3.5 w-3.5 text-[#7d5912]" />
                <span>Quyền riêng tư</span>
              </Link>
              <Link
                href="/terms"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c6c5d5] bg-[#f6f6ea] px-4 py-2.5 text-xs font-bold text-[#00003c] transition-colors hover:bg-[#efefd7]"
              >
                <FileText className="h-3.5 w-3.5 text-[#7d5912]" />
                <span>Điều khoản &amp; Bản quyền</span>
              </Link>
            </div>
          </div>

          <div className="mt-7 grid gap-4 border-t border-[#c6c5d5]/50 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {NON_COMMERCIAL_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#f6f6ea]/85 p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#7d5912] shadow-2xs">
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <h3 className="font-headline text-sm font-bold text-[#00003c]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-5.5 text-[#464653]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing Benediction & Footer */}
      <footer className="bg-[#f6f6ea]">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#7d5912]">
            Lời Chúc Phước
          </p>
          <blockquote className="mt-4 font-headline text-lg italic leading-8 text-[#00003c] sm:text-xl sm:leading-9">
            “{CLOSING_BENEDICTION.text}”
          </blockquote>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#7d5912]">
            — {CLOSING_BENEDICTION.reference}
          </p>
        </div>

        <div className="border-t border-[#c6c5d5]/55">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-7 text-xs text-[#464653] lg:flex-row sm:px-8">
            <p className="shrink-0 whitespace-nowrap font-semibold text-[#00003c]">
              Faithful — Trung Tín • Dự án phi thương mại • 2026
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-semibold lg:justify-end">
              <Link href="/install" className="hover:text-[#00003c]">
                Cài đặt .ipa
              </Link>
              <Link href="/app" className="hover:text-[#00003c]">
                Bản Web
              </Link>
              <Link href="/bible" className="hover:text-[#00003c]">
                Kinh Thánh
              </Link>
              <Link href="/policies" className="hover:text-[#00003c]">
                Phi thương mại
              </Link>
              <Link href="/privacy" className="hover:text-[#00003c]">
                Quyền riêng tư
              </Link>
              <Link href="/terms" className="hover:text-[#00003c]">
                Điều khoản
              </Link>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00003c]"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
