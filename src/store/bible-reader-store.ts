/**
 * Bible Reader Store (Zustand)
 * Quản lý state đọc Kinh Thánh:
 * - Vị trí đọc hiện tại
 * - Navigation (next/prev chapter)
 * - Lịch sử đọc
 * - Persist state vào localStorage
 */

import { create } from "zustand";
import {
  persist,
  createJSONStorage,
} from "zustand/middleware";
import {
  ReadingPosition,
  ReadingHistoryEntry,
  Chapter,
} from "@/types";
import { Streak } from "@/types/streak";
import { Highlight } from "@/types/highlight";
import { addHighlight as serviceAddHighlight, removeHighlight as serviceRemoveHighlight, clearHighlights as serviceClearHighlights, getHighlights as serviceGetHighlights } from "@/services/highlight-service";
import {
  getNextChapter,
  getPrevChapter,
  getBookMeta,
  getChapter,
} from "@/services/bible-service";

// ═══════════════════════════════
// Giới hạn lịch sử đọc
// ═══════════════════════════════
const MAX_HISTORY = 50;
// Default user identifier for single‑user local storage (placeholder)
const DEFAULT_USER_ID = "default_user";

// ═══════════════════════════════
// Interface cho Store
// ═══════════════════════════════
export interface BibleReaderState {
  // ── Highlight state ──
  highlights: Highlight[];
  /** Vị trí đọc hiện tại */
  currentPosition: ReadingPosition;
  /** Dữ liệu chương đang hiển thị */
  currentChapterData: Chapter | null;
  /** Đang loading dữ liệu */
  isLoading: boolean;
  /** Lịch sử đọc */
  readingHistory: ReadingHistoryEntry[];

  // ── Actions ──────────────────
  /** Chọn sách để đọc */
  setCurrentBook: (bookId: string) => void;
  /** Chọn chương để đọc */
  setCurrentChapter: (
    chapter: number
  ) => void;
  /** Đi đến câu cụ thể */
  goToVerse: (verse: number) => void;
  /** Chuyển chương tiếp (auto-switch) */
  nextChapter: () => void;
  /** Chuyển chương trước (auto-switch) */
  prevChapter: () => void;
  /** Đi đến vị trí cụ thể */
  goTo: (
    bookId: string,
    chapter: number,
    verse?: number
  ) => void;
  /** Load dữ liệu chương hiện tại */
  loadChapterData: () => Promise<void>;
  /** Load highlights */
  loadHighlights: (userId: string) => Promise<void>;
  /** Xóa lịch sử đọc */
  clearHistory: () => void;
  /** Highlight actions */
  addHighlight: (highlight: Omit<Highlight, "id" | "createdAt">) => Promise<void>;
  removeHighlight: (id: string) => Promise<void>;
  clearHighlights: () => Promise<void>;
  /** Streak data */
  streak: Streak | null;
  /** Load streak */
  loadStreak: (userId: string) => Promise<void>;
  /** Record reading for streak */
  recordReading: (userId: string) => Promise<void>;
  /** Update streak info */
  updateStreak: (streak: Streak) => void;
}

// ═══════════════════════════════
// Vị trí mặc định: Sáng Thế Ký 1:1
// ═══════════════════════════════
const DEFAULT_POSITION: ReadingPosition = {
  bookId: "sa",
  chapter: 1,
  verse: 1,
};

/**
 * Thêm entry vào lịch sử đọc
 * Tránh duplicate liên tiếp
 * Giữ max 50 entries
 */
const addToHistory = (
  history: ReadingHistoryEntry[],
  bookId: string,
  chapter: number
): ReadingHistoryEntry[] => {
  const meta = getBookMeta(bookId);
  if (!meta) return history;

  // Tránh duplicate entry cuối cùng
  const lastEntry = history[0];
  const isDuplicate =
    lastEntry?.bookId === bookId &&
    lastEntry?.chapter === chapter;
  if (isDuplicate) return history;

  const newEntry: ReadingHistoryEntry = {
    bookId,
    bookName: meta.bookName,
    chapter,
    timestamp: new Date().toISOString(),
  };

  // Thêm vào đầu, giới hạn MAX_HISTORY
  return [
    newEntry,
    ...history,
  ].slice(0, MAX_HISTORY);
};

// ═══════════════════════════════
// Tạo Store
// ═══════════════════════════════
export const useBibleReaderStore = create<
  BibleReaderState
>()(
  persist(
    (set, get) => ({
      // ── State ────────────────
      currentPosition: DEFAULT_POSITION,
          streak: null,
highlights: [],
      currentChapterData: null,
      isLoading: false,
      readingHistory: [],

      // ── Actions ──────────────

      /**
       * Chọn sách → reset về chương 1
       */
      setCurrentBook: (bookId) => {
        const meta = getBookMeta(bookId);
        if (!meta) return;

        set((state) => ({
          currentPosition: {
            bookId,
            chapter: 1,
            verse: 1,
          },
          readingHistory: addToHistory(
            state.readingHistory,
            bookId,
            1
          ),
        }));

        // Auto-load chapter data
        get().loadChapterData();
      },

      /**
       * Chọn chương cụ thể
       */
      setCurrentChapter: (chapter) => {
        const { currentPosition } = get();
        const meta = getBookMeta(
          currentPosition.bookId
        );
        if (!meta) return;

        // Validate range
        const isValid =
          chapter >= 1 &&
          chapter <= meta.totalChapters;
        if (!isValid) return;

        set((state) => ({
          currentPosition: {
            ...state.currentPosition,
            chapter,
            verse: 1,
          },
          readingHistory: addToHistory(
            state.readingHistory,
            state.currentPosition.bookId,
            chapter
          ),
        }));

        get().loadChapterData();
      },

      /**
       * Scroll/jump đến câu
       */
      goToVerse: (verse) => {
        set((state) => ({
          currentPosition: {
            ...state.currentPosition,
            verse,
          },
        }));
      },

      /**
       * Chương tiếp theo
       * Auto-switch sang sách kế tiếp
       */
      nextChapter: () => {
        const { currentPosition } = get();
        const { bookId, chapter } =
          currentPosition;

        const next = getNextChapter(
          bookId, chapter
        );

        // Đã hết Khải Huyền
        if (!next) return;

        set((state) => ({
          currentPosition: {
            bookId: next.bookId,
            chapter: next.chapter,
            verse: 1,
          },
          readingHistory: addToHistory(
            state.readingHistory,
            next.bookId,
            next.chapter
          ),
        }));

        get().loadChapterData();
      },

      /**
       * Chương trước đó
       * Auto-switch về sách trước
       */
      prevChapter: () => {
        const { currentPosition } = get();
        const { bookId, chapter } =
          currentPosition;

        const prev = getPrevChapter(
          bookId, chapter
        );

        // Đã ở Sáng Thế Ký 1
        if (!prev) return;

        set((state) => ({
          currentPosition: {
            bookId: prev.bookId,
            chapter: prev.chapter,
            verse: 1,
          },
          readingHistory: addToHistory(
            state.readingHistory,
            prev.bookId,
            prev.chapter
          ),
        }));

        get().loadChapterData();
      },

      /**
       * Đi đến vị trí cụ thể
       * (book + chapter + verse)
       */
      goTo: (bookId, chapter, verse = 1) => {
        const meta = getBookMeta(bookId);
        if (!meta) return;

        const isValid =
          chapter >= 1 &&
          chapter <= meta.totalChapters;
        if (!isValid) return;

        set((state) => ({
          currentPosition: {
            bookId,
            chapter,
            verse,
          },
          readingHistory: addToHistory(
            state.readingHistory,
            bookId,
            chapter
          ),
        }));

        get().loadChapterData();
      },

      /**
       * Load dữ liệu chương từ JSON
       * Sử dụng lazy loading
       */
      loadChapterData: async () => {
        const { currentPosition } = get();
        const { bookId, chapter } =
          currentPosition;

        set({ isLoading: true });

        try {
          const data = await getChapter(
            bookId, chapter
          );
          set({
            currentChapterData: data,
            isLoading: false,
          });
        } catch {
          console.error(
            `Lỗi load: ${bookId} ${chapter}`
          );
          set({ isLoading: false });
        }
      },

      /**
       * Load highlights for user
       */
      loadHighlights: async (userId: string) => {
        const highlights = await serviceGetHighlights(userId);
        set({ highlights });
      },

      /**
       * Xóa toàn bộ lịch sử đọc
       */
clearHistory: () => {
            set({ readingHistory: [] });
          },
          // Highlight actions
          addHighlight: async (highlight: Omit<Highlight, "id" | "createdAt">) => {
            const newHighlight = await serviceAddHighlight(highlight);
            if (newHighlight) {
              const highlights = await serviceGetHighlights(highlight.userId);
              set({ highlights });
            }
          },
          removeHighlight: async (id: string) => {
            const success = await serviceRemoveHighlight(id);
            if (success) {
              const highlights = await serviceGetHighlights(DEFAULT_USER_ID);
              set({ highlights });
            }
          },
          clearHighlights: async () => {
            const success = await serviceClearHighlights(DEFAULT_USER_ID);
            if (success) {
              set({ highlights: [] });
            }
          },
          loadStreak: async (userId: string) => {
            const { getStreak } = await import("@/services/streak-service");
            const streak = await getStreak(userId);
            set({ streak });
          },
          recordReading: async (userId: string) => {
            const { recordReading } = await import("@/services/streak-service");
            const streak = await recordReading(userId, get().currentPosition);
            if (streak) {
              set({ streak });
            }
          },
          updateStreak: (streak) => {
            set({ streak });
          },

    }),
    {
      // ── Persist Config ────────
      name: "faithful-bible-reader",
      storage: createJSONStorage(
        () => localStorage
      ),
      // Chỉ persist position & history
      // Không persist chapter data (lazy load)
      partialize: (state) => ({
        currentPosition:
          state.currentPosition,
        readingHistory:
          state.readingHistory,
      }),
    }
  )
);
