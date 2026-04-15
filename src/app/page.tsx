"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Book,
  Bookmark,
  Calendar,
  CheckCircle,
  Clock,
  MessageCircle,
  Music,
  PenTool,
  Plus,
  Share,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/AuthProvider";
import { getStreak } from "@/services/streak-service";
import { Streak } from "@/types/streak";

type HomeVerse = {
  id: string;
  text: string;
  book_id: string;
  chapter: number;
  verse: number;
};

type HomeNote = {
  id: string;
  title: string | null;
  content: string;
  book_id: string;
  chapter: number;
  verse: number;
  updated_at: string;
};

type VerseOfDay = {
  dateKey: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  reference: string;
};

const DEFAULT_VERSE_OF_DAY: VerseOfDay = {
  dateKey: "default",
  bookId: "thi",
  bookName: "Thi-thien",
  chapter: 23,
  verse: 1,
  text: "Chúa là Đấng chăn giữ tôi, tôi sẽ chẳng thiếu thốn gì.",
  reference: "Thi thiên 23:1",
};

const WEEK_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function normalizeStreak(data: Streak | null) {
  const source = (data || {}) as Record<string, unknown>;
  return {
    currentStreak:
      (typeof source.currentStreak === "number" ? source.currentStreak : null) ??
      (typeof source.current_streak === "number" ? source.current_streak : null) ??
      0,
    totalReadDays:
      (typeof source.totalReadDays === "number" ? source.totalReadDays : null) ??
      (typeof source.total_read_days === "number" ? source.total_read_days : null) ??
      0,
    todayReadCompleted:
      (typeof source.todayReadCompleted === "boolean" ? source.todayReadCompleted : null) ??
      (typeof source.today_read_completed === "boolean" ? source.today_read_completed : null) ??
      false,
  };
}

function truncate(text: string, max = 120) {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}...`;
}

function formatRef(bookId: string, chapter: number, verse: number) {
  return `${bookId.toUpperCase()} ${chapter}:${verse}`;
}

export default function Home() {
  const { user } = useSession();
  const [streak, setStreak] = useState<Streak | null>(null);
  const [favoriteVerses, setFavoriteVerses] = useState<HomeVerse[]>([]);
  const [recentNotes, setRecentNotes] = useState<HomeNote[]>([]);
  const [verseOfDay, setVerseOfDay] = useState<VerseOfDay>(DEFAULT_VERSE_OF_DAY);

  useEffect(() => {
    const loadVerseOfDay = async () => {
      try {
        const response = await fetch("/api/verse-of-day", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || "Không thể tải câu gốc trong ngày");
        }
        setVerseOfDay(data as VerseOfDay);
      } catch (error) {
        console.error("Không thể tải câu gốc trong ngày", error);
        setVerseOfDay(DEFAULT_VERSE_OF_DAY);
      }
    };

    void loadVerseOfDay();
  }, []);

  const loadHomeData = useCallback(async () => {
    if (!user?.id) {
      setStreak(null);
      setFavoriteVerses([]);
      setRecentNotes([]);
      return;
    }

    try {
      const [streakData, versesRes, notesRes] = await Promise.all([
        getStreak(user.id),
        fetch("/api/verse-collections", { cache: "no-store" }),
        fetch("/api/notes", { cache: "no-store" }),
      ]);

      setStreak(streakData);

      if (versesRes.ok) {
        const verses = (await versesRes.json()) as HomeVerse[];
        setFavoriteVerses(Array.isArray(verses) ? verses.slice(0, 2) : []);
      } else {
        setFavoriteVerses([]);
      }

      if (notesRes.ok) {
        const notes = (await notesRes.json()) as HomeNote[];
        setRecentNotes(Array.isArray(notes) ? notes.slice(0, 2) : []);
      } else {
        setRecentNotes([]);
      }
    } catch (error) {
      console.error("Không thể tải dữ liệu trang chủ", error);
      setFavoriteVerses([]);
      setRecentNotes([]);
    }
  }, [user?.id]);

  useEffect(() => {
    void loadHomeData();
  }, [loadHomeData]);

  const streakView = useMemo(() => normalizeStreak(streak), [streak]);
  const progressPercent = Math.min(100, Math.round((streakView.totalReadDays / 365) * 100));
  const circumference = 351.8;
  const progressOffset = circumference - (progressPercent / 100) * circumference;
  const weeklyStreakTiles = useMemo(() => {
    const completedOffsets = new Set<number>();
    const streakDays = Math.max(0, Math.floor(streakView.currentStreak));
    const startOffset = streakView.todayReadCompleted ? 0 : 1;

    for (let i = 0; i < streakDays; i += 1) {
      const offset = startOffset + i;
      if (offset <= 6) {
        completedOffsets.add(offset);
      }
    }

    return Array.from({ length: 7 }, (_, index) => {
      const offset = 6 - index;
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const dayLabel = WEEK_LABELS[date.getDay()] || "N/A";

      return {
        key: `${date.toISOString().slice(0, 10)}-${offset}`,
        label: offset === 0 ? "Nay" : dayLabel,
        isToday: offset === 0,
        isCompleted: completedOffsets.has(offset),
      };
    });
  }, [streakView.currentStreak, streakView.todayReadCompleted]);

  const onShareVerseOfDay = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để chia sẻ câu gốc");
      return;
    }

    const content = [
      "## Câu gốc trong ngày",
      "",
      `> "${verseOfDay.text}"`,
      "",
      `- ${verseOfDay.reference}`,
    ].join("\n");

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          communityId: null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể đăng bài vào cộng đồng");
      }

      toast.success("Đã chia sẻ câu gốc vào cộng đồng");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể chia sẻ lúc này");
    }
  };

  const onSaveVerseOfDay = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để lưu câu gốc");
      return;
    }

    try {
      const response = await fetch("/api/verse-collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: verseOfDay.bookId,
          chapter: verseOfDay.chapter,
          verse: verseOfDay.verse,
          text: verseOfDay.text,
          collectionName: "Yêu thích",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể lưu câu gốc");
      }

      toast.success("Đã lưu câu gốc vào bộ sưu tập");
      await loadHomeData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu câu gốc");
    }
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-12">
      <section className="mx-auto mb-12 max-w-7xl px-4 pt-8 md:px-8">
        <div className="relative min-h-[320px] items-center overflow-hidden rounded-xl bg-surface shadow-sm">
          <div
            className="absolute inset-0 z-0 bg-surface-container"
            style={{
              backgroundImage: "url('https://i.postimg.cc/hj1TCnnR/pngtree-grass-plant-earth-leaves-picture-image-2383232.png')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-surface via-surface/40 to-transparent" />
          </div>
          <div className="relative z-10 max-w-2xl p-8 md:p-16">
            <span className="mb-4 block text-xs font-bold uppercase tracking-widest text-secondary">Câu Gốc Trong Ngày</span>
            <h2 className="mb-6 text-3xl font-bold italic leading-tight text-primary md:text-4xl">{verseOfDay.text}</h2>
            <p className="mb-8 font-medium text-on-surface/70">- {verseOfDay.reference}</p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={onShareVerseOfDay}
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-sm transition-all active:scale-95 hover:bg-primary/90"
              >
                <Share size={18} /> Chia sẻ
              </button>
              <button
                type="button"
                onClick={onSaveVerseOfDay}
                className="rounded-xl border border-primary/20 px-6 py-3 font-semibold text-primary transition-all active:scale-95 hover:bg-primary/5"
              >
                Lưu lại
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 md:grid-cols-12 md:px-8">
        <div className="space-y-8 md:col-span-8">
          <div className="rounded-xl bg-surface-container-low p-8 shadow-sm">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h3 className="mb-1 text-2xl font-bold text-primary">Hành trình hàng ngày</h3>
                <p className="text-sm font-medium text-on-surface/60">
                  {user
                    ? `Bạn đã duy trì thói quen ${streakView.currentStreak} ngày liên tiếp!`
                    : "Đăng nhập để theo dõi hành trình đọc Kinh Thánh"}
                </p>
              </div>
              <div className="text-right">
                <span className="text-4xl font-bold text-secondary">{streakView.currentStreak}</span>
                <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">Ngày</p>
              </div>
            </div>

            <div className="flex justify-between gap-2 overflow-x-auto pb-2">
              {weeklyStreakTiles.map((tile) => (
                <div
                  key={tile.key}
                  className={`flex aspect-square min-w-[40px] flex-1 flex-col items-center justify-center rounded-lg border ${
                    tile.isCompleted
                      ? "border-secondary/10 bg-surface-container-highest"
                      : tile.isToday
                      ? "border-secondary/30 bg-secondary-container shadow-sm"
                      : "border-outline-variant/15 bg-surface opacity-50"
                  }`}
                >
                  <span
                    className={`mb-1 text-[10px] font-bold ${
                      tile.isToday ? "text-on-secondary-container" : "text-on-surface/40"
                    }`}
                  >
                    {tile.label}
                  </span>
                  {tile.isCompleted ? (
                    <CheckCircle size={16} className="text-secondary" fill="currentColor" stroke="white" />
                  ) : tile.isToday ? (
                    <Clock size={16} className="text-secondary" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-xl bg-primary p-8 text-on-primary shadow-sm md:flex-row">
            <div className="absolute right-0 top-0 p-4 opacity-10">
              <Book size={120} strokeWidth={1} />
            </div>
            <div className="z-10 text-center md:text-left">
              <h3 className="mb-2 text-xl font-bold">Tiếp tục đọc</h3>
              <p className="text-sm font-medium text-on-primary">Mở trình đọc để tiếp tục hành trình của bạn.</p>
            </div>
            <Link
              href="/bible"
              className="z-10 flex items-center gap-3 rounded-xl bg-surface px-8 py-4 font-bold text-primary shadow-lg shadow-black/20 transition-all hover:bg-secondary/90 hover:text-surface active:scale-95"
            >
              Mở ngày <ArrowRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Link href="/bible" className="group flex flex-col items-center rounded-xl bg-surface-container-high p-6 text-center shadow-sm transition-all hover:bg-surface-container-highest">
              <Book className="mb-3 text-primary transition-transform group-hover:scale-110" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Kinh Thánh</span>
            </Link>
            <Link href="/hymns" className="group flex flex-col items-center rounded-xl bg-surface-container-high p-6 text-center shadow-sm transition-all hover:bg-surface-container-highest">
              <Music className="mb-3 text-primary transition-transform group-hover:scale-110" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Thánh ca</span>
            </Link>
            <Link href="/notes" className="group flex flex-col items-center rounded-xl bg-surface-container-high p-6 text-center shadow-sm transition-all hover:bg-surface-container-highest">
              <PenTool className="mb-3 text-primary transition-transform group-hover:scale-110" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Ghi Chú</span>
            </Link>
            <Link href="/community" className="group flex flex-col items-center rounded-xl bg-surface-container-high p-6 text-center shadow-sm transition-all hover:bg-surface-container-highest">
              <MessageCircle className="mb-3 text-primary transition-transform group-hover:scale-110" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Cộng Đồng</span>
            </Link>
          </div>

          <div className="space-y-6 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-primary">Lời Chúa Yêu Thích</h3>
              <Link href="/verse-collections" className="text-xs font-bold text-secondary hover:underline">
                Xem tất cả
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {(favoriteVerses.length > 0
                ? favoriteVerses
                : [
                    {
                      id: "fallback-1",
                      text: "Phước cho những kẻ nhu mì, vì sẽ hưởng được đất.",
                      book_id: "mat",
                      chapter: 5,
                      verse: 5,
                    },
                    {
                      id: "fallback-2",
                      text: "Đức Giê-hô-va là Đấng chân thật giữ tôi; tôi sẽ không thiếu thốn gì.",
                      book_id: "thi",
                      chapter: 23,
                      verse: 1,
                    },
                  ]
              ).map((verse) => (
                <div key={verse.id} className="rounded-xl border-l-4 border-secondary bg-surface-container-lowest p-6 shadow-sm">
                  <p className="text-lg italic leading-relaxed text-primary">{truncate(verse.text, 140)}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                      {formatRef(verse.book_id, verse.chapter, verse.verse)}
                    </span>
                    <Bookmark className="text-secondary" size={16} fill="currentColor" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8 md:col-span-4">
          <div className="relative flex flex-col items-center overflow-hidden rounded-xl border-l-4 border-secondary bg-surface-container-lowest p-8 shadow-sm">
            <h4 className="mb-6 w-full text-left text-lg font-bold text-primary">Tiến độ đọc Kinh Thánh</h4>
            <div className="relative mb-6 h-32 w-32">
              <svg className="h-full w-full -rotate-90 transform">
                <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="56" stroke="currentColor" strokeWidth="8" />
                <circle
                  className="text-secondary"
                  cx="64"
                  cy="64"
                  fill="transparent"
                  r="56"
                  stroke="currentColor"
                  strokeDasharray={circumference}
                  strokeDashoffset={progressOffset}
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-primary">{progressPercent}%</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-on-surface/40">Hoan tat</span>
              </div>
            </div>
            <p className="mb-6 text-center text-sm font-medium italic text-on-surface/60">Đang phát triển tiến độ cá nhân, nơi bạn có thể theo dõi sự tiến bộ của mình trong việc đọc Kinh Thánh.</p>
            <Link href="/profile" className="w-full text-center text-xs font-bold uppercase tracking-widest text-secondary transition-opacity hover:opacity-70">
              Đang phát triển
            </Link>
          </div>

          <div className="rounded-xl bg-surface-container-low p-6 shadow-sm">
            <h4 className="mb-6 flex items-center justify-between text-lg font-bold text-primary">
              Ghi chu moi nhat
              <Link href="/notes" className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container text-secondary transition-colors hover:text-secondary/80">
                <Plus size={18} />
              </Link>
            </h4>
            <div className="space-y-4">
              {(recentNotes.length > 0
                ? recentNotes
                : [
                    {
                      id: "note-fallback-1",
                      title: "Suy ngam ve Tinh Yeu",
                      content: "Doan Kinh Thanh Giang 3:16 nhac nho toi ve su hy sinh vo dieu kien...",
                      book_id: "gio",
                      chapter: 3,
                      verse: 16,
                      updated_at: new Date().toISOString(),
                    },
                    {
                      id: "note-fallback-2",
                      title: "Loi hua binh an",
                      content: "Khi cam thay lo au, Phi-lip 4:6-7 la diem tua vung chac...",
                      book_id: "phi",
                      chapter: 4,
                      verse: 6,
                      updated_at: new Date().toISOString(),
                    },
                  ]
              ).map((note) => (
                <Link
                  key={note.id}
                  href="/notes"
                  className="block rounded-lg border border-outline-variant/10 bg-surface p-4 shadow-sm transition-colors hover:bg-surface-container"
                >
                  <p className="mb-1 text-sm font-bold text-primary transition-colors hover:text-secondary">{note.title || formatRef(note.book_id, note.chapter, note.verse)}</p>
                  <p className="line-clamp-2 text-xs text-on-surface/50">{truncate(note.content, 120)}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low p-6 shadow-sm">
            <h4 className="mb-3 flex items-center gap-2 text-lg font-bold text-primary">
              <Calendar size={18} /> Hoat dong nhanh
            </h4>
            <div className="space-y-2 text-sm">
              <Link href="/community" className="block rounded-lg bg-surface px-4 py-2 hover:bg-surface-container">
                Vao Cong dong
              </Link>
              <Link href="/hymns" className="block rounded-lg bg-surface px-4 py-2 hover:bg-surface-container">
                Mo Thu vien Thanh ca
              </Link>
              <Link href="/profile" className="block rounded-lg bg-surface px-4 py-2 hover:bg-surface-container">
                Xem trang ca nhan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
