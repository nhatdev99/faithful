import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Code2,
  Download,
  FileText,
  HeartHandshake,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { FaithfulLogo } from "@/components/ui/FaithfulLogo";
import {
  CONTACT_EMAIL,
  GITHUB_ISSUES_URL,
  GITHUB_REPO_URL,
  POLICY_LAST_UPDATED,
  SITE_NAME,
} from "@/lib/site-config";

export type PolicyTabKey = "policies" | "privacy" | "terms";

interface PolicyLayoutProps {
  activeTab: PolicyTabKey;
  eyebrow: string;
  title: string;
  lead: string;
  quickSummary: string[];
  children: ReactNode;
}

const POLICY_TABS: Array<{
  key: PolicyTabKey;
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof HeartHandshake;
}> = [
  {
    key: "policies",
    href: "/policies",
    label: "Tuyên ngôn Phi thương mại",
    shortLabel: "Phi thương mại",
    icon: HeartHandshake,
  },
  {
    key: "privacy",
    href: "/privacy",
    label: "Chính sách Quyền riêng tư",
    shortLabel: "Quyền riêng tư",
    icon: Lock,
  },
  {
    key: "terms",
    href: "/terms",
    label: "Điều khoản & Bản quyền",
    shortLabel: "Điều khoản",
    icon: FileText,
  },
];

export function PolicyLayout({
  activeTab,
  eyebrow,
  title,
  lead,
  quickSummary,
  children,
}: PolicyLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f6f6ea] text-[#1b1d0e] selection:bg-[#a8812f]/20 selection:text-[#00003c]">
      {/* Sticky Minimal Sanctuary Header */}
      <header className="sticky top-0 z-40 border-b border-[#c6c5d5]/45 bg-[#f6f6ea]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <FaithfulLogo
              size={36}
              className="shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-headline text-base font-bold tracking-tight text-[#00003c] sm:text-lg">
                Trung Tín
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7d5912]">
                Faithful
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c6c5d5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00003c] transition-colors hover:bg-[#efefd7]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span>Trang chủ</span>
            </Link>
            <Link
              href="/install"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00003c] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#14145c]"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-[#e9c176]" />
              <span className="hidden sm:inline">Cài đặt iOS (.ipa)</span>
              <span className="sm:hidden">Cài iOS</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Hero Card & Policy Switcher */}
        <section className="relative overflow-hidden rounded-3xl border border-[#c6c5d5]/70 bg-white p-6 shadow-sm sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#00003c] via-[#a8812f] to-[#00003c]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#a8812f]/35 bg-[#f5f5dc] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7d5912]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{eyebrow}</span>
            </div>
            <span className="inline-flex items-center rounded-full bg-[#00003c]/8 px-3 py-1 text-[11px] font-bold text-[#00003c]">
              Dự án phi thương mại · Cập nhật {POLICY_LAST_UPDATED}
            </span>
          </div>

          <h1 className="mt-5 font-headline text-3xl font-bold leading-tight text-[#00003c] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#464653] sm:text-base sm:leading-8">
            {lead}
          </p>

          {/* 3-Tab Policy Navigation */}
          <nav
            aria-label="Chuyển đổi giữa các trang chính sách"
            className="mt-7 flex flex-wrap gap-2.5 border-t border-[#c6c5d5]/50 pt-6"
          >
            {POLICY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.key === activeTab;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "inline-flex items-center gap-2 rounded-full bg-[#00003c] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors"
                      : "inline-flex items-center gap-2 rounded-full border border-[#c6c5d5] bg-[#f6f6ea] px-4 py-2 text-xs font-bold text-[#00003c] transition-colors hover:border-[#a8812f]/60 hover:bg-[#efefd7]"
                  }
                >
                  <Icon
                    className={
                      isActive
                        ? "h-3.5 w-3.5 shrink-0 text-[#e9c176]"
                        : "h-3.5 w-3.5 shrink-0 text-[#7d5912]"
                    }
                  />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </Link>
              );
            })}
          </nav>

          {/* Plain-Language Quick Summary */}
          <div className="mt-6 rounded-2xl border border-[#a8812f]/30 bg-[#f6f6ea] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d5912]">
              Tóm tắt nhanh dễ hiểu
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#1b1d0e]">
              {quickSummary.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a8812f]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Page Specific Content */}
        <div className="mt-8 space-y-6">{children}</div>

        {/* Transparent Public Contact & Community Attribution */}
        <section
          aria-labelledby="policy-contact-heading"
          className="mt-10 rounded-3xl border border-[#c6c5d5]/70 bg-[#00003c] p-6 text-[#f6f6ea] sm:p-8"
        >
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#e9c176]">
                Liên Hệ Minh Bạch
              </p>
              <h2
                id="policy-contact-heading"
                className="mt-2 font-headline text-2xl font-bold text-white"
              >
                Phản hồi, góp ý hoặc yêu cầu về quyền riêng tư &amp; bản quyền
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-[#d4d5e8]">
                <strong>{SITE_NAME}</strong> là dự án cộng đồng Cơ Đốc phi thương
                mại. Mọi câu hỏi về chính sách, yêu cầu gỡ bỏ nội dung bản quyền
                hoặc đề xuất xóa dữ liệu web đều được tiếp nhận công khai và
                phản hồi trong vòng 48 giờ.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:col-span-5">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e9c176]/15 text-[#e9c176]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#e9c176]">
                    Email hỗ trợ chính thức
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    {CONTACT_EMAIL}
                  </p>
                </div>
              </a>

              <a
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e9c176]/15 text-[#e9c176]">
                  <Code2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#e9c176]">
                    Mã nguồn &amp; Phản hồi công khai
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    github.com/nhatdev99/faithful
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Consistent Footer */}
      <footer className="mt-10 border-t border-[#c6c5d5]/55 bg-[#f6f6ea]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-5 py-7 text-xs text-[#464653] sm:flex-row sm:px-8">
          <p className="font-semibold text-[#00003c]">
            {SITE_NAME} • Dự án phi thương mại • 2026
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-semibold">
            <Link href="/" className="hover:text-[#00003c]">
              Trang chủ
            </Link>
            <Link href="/policies" className="hover:text-[#00003c]">
              Phi thương mại
            </Link>
            <Link href="/privacy" className="hover:text-[#00003c]">
              Quyền riêng tư
            </Link>
            <Link href="/terms" className="hover:text-[#00003c]">
              Điều khoản &amp; Bản quyền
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
      </footer>
    </div>
  );
}
