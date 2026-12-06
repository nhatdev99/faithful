"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Edit,
  Heart,
  Languages,
  Lock,
  LogOut,
  MapPin,
  Bell,
  Quote,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { logout } from "@/actions/auth";
import { toast } from "sonner";
import { ProfileSkeleton } from "./ProfileSkeleton";

interface ProfileResponse {
  user: {
    id: string;
    name: string;
    image: string | null;
    bio: string | null;
    location: string | null;
    createdAt: string;
  };
  streak: {
    currentStreak: number;
    longestStreak: number;
    totalReadDays: number;
    lastReadDate: string | null;
    todayReadCompleted: boolean;
  };
  chartData: Array<{
    day: string;
    verses: number;
  }>;
  savedVerses: Array<{
    id: string;
    text: string | null;
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
  }>;
  totalSavedCount: number;
  notesCount: number;
  highlightsCount: number;
  groups: Array<{
    id: string;
    name: string;
    description?: string;
    image?: string;
  }>;
}

function formatJoinDate(value: string | null | undefined) {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return `Tham gia  ${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfilePageClient() {
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });

        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        const json = await res.json();

        if (!res.ok || !json?.data) {
          setProfile(null);
          return;
        }

        setProfile(json.data as ProfileResponse);
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  const maxChartValue = useMemo(() => {
    if (!profile?.chartData?.length) return 1;
    return Math.max(...profile.chartData.map((item) => item.verses), 1);
  }, [profile?.chartData]);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    const result = await logout();
    setIsLoggingOut(false);

    if (result?.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Đã đăng xuất");
    router.replace("/login");
    router.refresh();
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!profile?.user) {
    return <div className="p-6 text-sm text-on-surface-variant">Không có dữ liệu hồ sơ.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-14 flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="relative">
          {profile.user.image ? (
            <Image
              src={profile.user.image}
              alt={profile.user.name}
              width={160}
              height={160}
              className="h-28 w-28 rounded-full border-4 border-surface-container object-cover shadow-xl md:h-40 md:w-40"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-surface-container bg-surface-container text-2xl font-bold text-primary shadow-xl md:h-40 md:w-40 md:text-4xl">
              {getInitials(profile.user.name || "U")}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-4 border-surface bg-secondary text-on-primary">
            <ShieldCheck size={16} />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary md:text-5xl">{profile.user.name || "Người dùng"}</h1>
          <p className="mt-2 font-headline text-base italic text-secondary md:text-lg">
            {profile.user.bio || '"Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi." '}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <div className="flex items-center gap-2 rounded-xl bg-surface-container-low px-3 py-2 text-sm text-on-surface-variant">
              <CalendarDays size={15} className="text-secondary" />
              <span>{formatJoinDate(profile.user.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-surface-container-low px-3 py-2 text-sm text-on-surface-variant">
              <MapPin size={15} className="text-secondary" />
              <span>{profile.user.location || "Chưa cập nhật địa điểm"}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90"
          onClick={() => router.push("/profile?edit=1")}
        >
          <Edit size={16} />
          Sửa hồ sơ
        </button>
      </header>

      <section className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border-l-4 border-secondary bg-surface-container-lowest p-6 shadow-[0px_12px_32px_rgba(27,29,14,0.05)] lg:col-span-1">
          <h2 className="font-headline text-2xl text-primary">Hành Trình Tâm Linh</h2>
          <div className="mt-4 flex items-end gap-2">
            <span className="font-headline text-6xl font-bold text-primary">{profile.streak.currentStreak}</span>
            <span className="pb-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">Ngày liên tiếp</span>
          </div>
          <p className="mt-4 text-sm text-on-surface-variant">Đã giữ lửa: {profile.streak.totalReadDays} ngày.</p>
          <p className="mt-4 text-sm text-on-surface-variant">Kỷ lục dài nhất: {profile.streak.longestStreak} ngày.</p>
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 7 }).map((_, index) => {
              const done = index < Math.min(profile.streak.currentStreak, 7);
              return (
                <div
                  key={index}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${done ? "bg-secondary text-on-primary" : "bg-surface-container text-outline"}`}
                >
                  {done ? <Check size={14} /> : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-surface-container p-6 lg:col-span-2">
          <div className="mb-8 flex items-start justify-between">
            <h2 className="font-headline text-2xl text-primary">Thống kê đọc Kinh Thánh</h2>
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">7 ngày qua</span>
          </div>
          <div className="flex h-52 items-end justify-between gap-3 px-2">
            {profile.chartData.map((item, idx) => {
              const height = Math.max(14, Math.round((item.verses / maxChartValue) * 100));
              const active = idx === profile.chartData.length - 1;
              return (
                <div key={`${item.day}-${idx}`} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className={`w-full rounded-t-lg ${active ? "bg-secondary shadow-lg shadow-secondary/25" : "bg-primary/15"}`}
                    style={{ height: `${height}%` }}
                    title={`${item.day}: ${item.verses}`}
                  />
                  <span className={`text-[10px] font-bold ${active ? "text-primary" : "text-on-surface-variant"}`}>{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mb-14">
        <div className="mb-7 flex items-baseline justify-between gap-3">
          <h2 className="font-headline text-3xl text-primary">Câu Gốc Đã Lưu</h2>
          <span className="text-sm font-bold text-secondary">Tổng {profile.totalSavedCount}</span>
        </div>

        {profile.savedVerses.length === 0 ? (
          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-low p-6 text-sm text-on-surface-variant">
            Bạn chưa lưu câu gốc nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {profile.savedVerses.map((verse) => (
              <article
                key={verse.id}
                className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm transition hover:shadow-xl"
              >
                <Quote className="mb-3 text-secondary/70" size={28} />
                <p className="mb-4 line-clamp-4 font-headline text-lg italic leading-relaxed text-primary">
                  {verse.text || "Chưa có nội dung câu kinh thánh."}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">{verse.reference}</span>
                  <div className="flex items-center gap-1 text-outline">
                    <button type="button" className="rounded p-1 hover:text-destructive" aria-label="favorite">
                      <Heart size={16} />
                    </button>
                    <button type="button" className="rounded p-1 hover:text-primary" aria-label="share">
                      <Share2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-6 font-headline text-3xl text-primary">Nhóm Đã Tham Gia</h2>
          {profile.groups.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low p-5 text-sm text-on-surface-variant">
              Chưa có dữ liệu nhóm.
            </div>
          ) : (
            <div className="space-y-3">
              {profile.groups.map((group) => (
                <div key={group.id} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                    {(group.name || "G").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-primary">{group.name}</h3>
                    <p className="text-sm text-on-surface-variant">{group.description || "Nhóm cộng đồng"}</p>
                  </div>
                  <ChevronRight className="text-outline" size={18} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-6 font-headline text-3xl text-primary">Quản Lý Tài Khoản</h2>
          <div className="rounded-2xl bg-surface-container-low p-2">
            <button type="button" className="flex w-full items-center justify-between rounded-xl p-4 text-left hover:bg-surface-container">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bell size={18} />
                </span>
                <span className="font-medium">Thông báo và nhắc nhở</span>
              </span>
              <ChevronRight className="text-outline" size={18} />
            </button>

            <button type="button" className="flex w-full items-center justify-between rounded-xl p-4 text-left hover:bg-surface-container">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Lock size={18} />
                </span>
                <span className="font-medium">Quyền riêng tư và bảo mật</span>
              </span>
              <ChevronRight className="text-outline" size={18} />
            </button>

            <button type="button" className="flex w-full items-center justify-between rounded-xl p-4 text-left hover:bg-surface-container">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Languages size={18} />
                </span>
                <span className="font-medium">Ngôn ngữ: Tiếng Việt</span>
              </span>
              <ChevronRight className="text-outline" size={18} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center justify-between rounded-xl p-4 text-left hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <LogOut size={18} />
                </span>
                <span className="font-medium text-destructive">{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <footer className="mt-20 border-t border-outline-variant/20 pt-10 text-center">
        <div className="relative inline-block rounded-3xl border border-secondary/15 bg-surface-container-lowest px-8 py-7">
          <div className="absolute left-0 top-0 h-full w-1 rounded-l-3xl bg-secondary" />
          <p className="font-headline text-xl italic text-primary">&ldquo;Vững vàng trong Đức Tin, trọn vẹn trong Tình Yêu.&rdquo;</p>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-on-surface-variant">Trung Tín</p>
        </div>
      </footer>
    </div>
  );
}
