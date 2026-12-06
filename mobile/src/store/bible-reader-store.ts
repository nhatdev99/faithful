import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  getBookMeta,
  getNextChapterPosition,
  getPrevChapterPosition,
} from "../constants/book-index";
import { getArmorProgress } from "../constants/streak-tiers";
import { getChapter } from "../services/bible-service";
import {
  getHighlightsByChapter,
  removeHighlightsForVerses,
  upsertHighlights,
} from "../services/highlight-service";
import { syncSmartReminders } from "../services/notification-service";
import {
  getStreak,
  recordReadingSessionWithOutcome,
} from "../services/streak-service";
import { useSettingsStore } from "./settings-store";
import {
  Chapter,
  DataDomainRevisions,
  Highlight,
  HighlightColorId,
  PendingScrollTarget,
  ReadingPosition,
  RecordReadingResult,
  ShareVersePayload,
  Streak,
  StreakCelebrationEvent,
} from "../types";

const DEFAULT_POSITION: ReadingPosition = {
  bookId: "sa",
  chapter: 1,
  verse: 1,
};

const INITIAL_REVISIONS: DataDomainRevisions = {
  highlights: 0,
  verses: 0,
  notes: 0,
  sermons: 0,
  streak: 0,
  profile: 0,
  journal: 0,
};

let nextScrollRequestId = 1;
let activeChapterLoadSeq = 0;

export function makeChapterKey(bookId: string, chapter: number): string {
  return `${bookId}:${chapter}`;
}

function toHighlightMap(list: Highlight[]): Record<number, Highlight> {
  const map: Record<number, Highlight> = {};
  for (const item of list) {
    map[item.verse] = item;
  }
  return map;
}

export interface BibleReaderState {
  currentPosition: ReadingPosition;
  currentChapterData: Chapter | null;
  chapterHighlights: Record<number, Highlight>;
  isLoading: boolean;
  /**
   * Lệnh cuộn 1 lần tới câu đích (chỉ đặt khi mở từ Tìm kiếm / Câu gốc / Ghi chú / Khí Giới).
   * Tự động xóa về null ngay sau khi cuộn xong để KHÔNG BAO GIỜ giật nhảy câu về sau!
   */
  pendingScrollTarget: PendingScrollTarget | null;
  /** Lưu vị trí cuộn Y của từng chương trong phiên đọc hiện tại */
  scrollOffsetByChapter: Record<string, number>;
  /** Nguồn duy nhất cho chuỗi ngày đọc (dùng chung toàn app) */
  streak: Streak | null;
  pendingStreakCelebration: StreakCelebrationEvent | null;
  pendingCompletedBook: string | null;
  streakModalBlocked: boolean;
  /** Biến đếm tách theo từng miền dữ liệu (thay thế dataRevision toàn cục gây nhảy câu) */
  revisions: DataDomainRevisions;
  /** Tổng phiên bản nhẹ để các màn hình tổng hợp dễ lắng nghe nếu cần */
  dataRevision: number;
  shareDraft: ShareVersePayload | null;

  /** Chỉ tải chương từ SQLite nếu chưa đúng bookId/chapter (hoặc force = true) */
  ensureChapterLoaded: (force?: boolean) => Promise<void>;
  /** Tải lại riêng highlight của chương hiện tại TẠI CHỖ (không bật isLoading, không nhảy cuộn) */
  refreshChapterHighlights: () => Promise<void>;
  /** Chuyển tới sách/chương/câu cụ thể; nếu verse > 1 đặt pendingScrollTarget dùng 1 lần */
  goTo: (bookId: string, chapter: number, verse?: number) => Promise<void>;
  consumePendingScroll: (requestId: number) => void;
  setChapterScrollOffset: (bookId: string, chapter: number, y: number) => void;
  nextChapter: () => Promise<void>;
  prevChapter: () => Promise<void>;
  /** Đánh dấu màu TẠI CHỖ (optimistic update, KHÔNG bật isLoading, KHÔNG đổi vị trí cuộn) */
  highlightVerses: (
    verses: { verse: number; text: string }[],
    color: HighlightColorId
  ) => Promise<void>;
  /** Gỡ đánh dấu màu TẠI CHỖ (KHÔNG bật isLoading, KHÔNG đổi vị trí cuộn) */
  clearVerseHighlights: (verseNumbers: number[]) => Promise<void>;
  loadStreak: () => Promise<void>;
  recordReading: () => Promise<RecordReadingResult>;
  setStreakModalBlocked: (blocked: boolean) => void;
  dismissStreakCelebration: () => void;
  clearPendingCompletedBook: () => void;
  bumpDomain: (domain: keyof DataDomainRevisions) => void;
  bumpAllDomains: () => void;
  setShareDraft: (payload: ShareVersePayload | null) => void;
}

export const useBibleReaderStore = create<BibleReaderState>()(
  persist(
    (set, get) => ({
      currentPosition: DEFAULT_POSITION,
      currentChapterData: null,
      chapterHighlights: {},
      isLoading: false,
      pendingScrollTarget: null,
      scrollOffsetByChapter: {},
      streak: null,
      pendingStreakCelebration: null,
      pendingCompletedBook: null,
      streakModalBlocked: false,
      revisions: INITIAL_REVISIONS,
      dataRevision: 0,
      shareDraft: null,

      ensureChapterLoaded: async (force = false) => {
        const { currentPosition, currentChapterData, isLoading } = get();
        const alreadyLoaded =
          currentChapterData !== null &&
          currentChapterData.bookId === currentPosition.bookId &&
          currentChapterData.chapter === currentPosition.chapter;

        if (!force && (alreadyLoaded || isLoading)) {
          return;
        }

        const seq = ++activeChapterLoadSeq;
        set({ isLoading: true });

        try {
          const [chapterData, highlights] = await Promise.all([
            getChapter(currentPosition.bookId, currentPosition.chapter),
            getHighlightsByChapter(
              currentPosition.bookId,
              currentPosition.chapter
            ),
          ]);

          // Tránh race condition khi người dùng chuyển chương nhanh liên tiếp
          if (seq !== activeChapterLoadSeq) return;

          set({
            currentChapterData: chapterData,
            chapterHighlights: toHighlightMap(highlights),
            isLoading: false,
          });
        } catch (error) {
          if (seq !== activeChapterLoadSeq) return;
          console.error("Không thể tải chương Kinh Thánh:", error);
          set({ isLoading: false });
        }
      },

      refreshChapterHighlights: async () => {
        const { currentPosition } = get();
        const highlights = await getHighlightsByChapter(
          currentPosition.bookId,
          currentPosition.chapter
        );
        // Cập nhật map tại chỗ — tuyệt đối không đổi isLoading hay currentChapterData
        const stillSameChapter =
          get().currentPosition.bookId === currentPosition.bookId &&
          get().currentPosition.chapter === currentPosition.chapter;
        if (!stillSameChapter) return;
        set({ chapterHighlights: toHighlightMap(highlights) });
      },

      goTo: async (bookId, chapter, verse = 1) => {
        const meta = getBookMeta(bookId);
        if (!meta || chapter < 1 || chapter > meta.totalChapters) return;

        const prev = get().currentPosition;
        const isSameChapter =
          prev.bookId === bookId &&
          prev.chapter === chapter &&
          get().currentChapterData?.bookId === bookId &&
          get().currentChapterData?.chapter === chapter;

        const targetVerse = Math.max(1, Math.floor(verse));
        const scrollTarget: PendingScrollTarget | null =
          targetVerse > 1 || !isSameChapter
            ? {
                bookId,
                chapter,
                verse: targetVerse,
                requestId: nextScrollRequestId++,
              }
            : null;

        set((state) => ({
          currentPosition: { bookId, chapter, verse: 1 },
          pendingScrollTarget: scrollTarget,
          // Khi chuyển sang chương khác thì reset vị trí cuộn cũ của chương đích nếu nhảy tới câu 1
          scrollOffsetByChapter:
            !isSameChapter && targetVerse === 1
              ? {
                  ...state.scrollOffsetByChapter,
                  [makeChapterKey(bookId, chapter)]: 0,
                }
              : state.scrollOffsetByChapter,
        }));

        if (!isSameChapter) {
          await get().ensureChapterLoaded(true);
        }
      },

      consumePendingScroll: (requestId) =>
        set((state) =>
          state.pendingScrollTarget?.requestId === requestId
            ? { pendingScrollTarget: null }
            : state
        ),

      setChapterScrollOffset: (bookId, chapter, y) =>
        set((state) => {
          const key = makeChapterKey(bookId, chapter);
          const safeY = Math.max(0, Math.round(y));
          if (state.scrollOffsetByChapter[key] === safeY) return state;
          return {
            scrollOffsetByChapter: {
              ...state.scrollOffsetByChapter,
              [key]: safeY,
            },
          };
        }),

      nextChapter: async () => {
        const { currentPosition } = get();
        const next = getNextChapterPosition(
          currentPosition.bookId,
          currentPosition.chapter
        );
        if (!next) return;

        await get().goTo(next.bookId, next.chapter, 1);
        await get().recordReading();
      },

      prevChapter: async () => {
        const { currentPosition } = get();
        const prev = getPrevChapterPosition(
          currentPosition.bookId,
          currentPosition.chapter
        );
        if (!prev) return;

        await get().goTo(prev.bookId, prev.chapter, 1);
        await get().recordReading();
      },

      highlightVerses: async (verses, color) => {
        if (verses.length === 0) return;
        const { currentPosition, chapterHighlights } = get();
        const nowIso = new Date().toISOString();

        // Cập nhật lạc quan (optimistic in-place) ngay lập tức để màu hiển thị tức thì 0ms
        const nextMap: Record<number, Highlight> = { ...chapterHighlights };
        for (const v of verses) {
          nextMap[v.verse] = {
            id: nextMap[v.verse]?.id ?? `optimistic_${v.verse}`,
            bookId: currentPosition.bookId,
            chapter: currentPosition.chapter,
            verse: v.verse,
            selectionText: v.text,
            color,
            createdAt: nextMap[v.verse]?.createdAt ?? nowIso,
            updatedAt: nowIso,
          };
        }
        set({ chapterHighlights: nextMap });

        await upsertHighlights(
          currentPosition.bookId,
          currentPosition.chapter,
          verses,
          color
        );
        await get().refreshChapterHighlights();
        get().bumpDomain("highlights");
      },

      clearVerseHighlights: async (verseNumbers) => {
        if (verseNumbers.length === 0) return;
        const { currentPosition, chapterHighlights } = get();

        const nextMap: Record<number, Highlight> = { ...chapterHighlights };
        for (const num of verseNumbers) {
          delete nextMap[num];
        }
        set({ chapterHighlights: nextMap });

        await removeHighlightsForVerses(
          currentPosition.bookId,
          currentPosition.chapter,
          verseNumbers
        );
        await get().refreshChapterHighlights();
        get().bumpDomain("highlights");
      },

      loadStreak: async () => {
        const streak = await getStreak();
        set({ streak });
      },

      recordReading: async () => {
        const { currentPosition } = get();
        const outcome = await recordReadingSessionWithOutcome(
          currentPosition.bookId,
          currentPosition.chapter
        );
        const progress = getArmorProgress(outcome.streak.currentStreak);
        const changed = outcome.didIncrementToday || outcome.didRecordNewChapter;

        set((state) => ({
          streak: outcome.streak,
          revisions: changed
            ? {
                ...state.revisions,
                streak: state.revisions.streak + 1,
                journal: state.revisions.journal + 1,
              }
            : state.revisions,
          dataRevision: changed ? state.dataRevision + 1 : state.dataRevision,
          pendingCompletedBook:
            outcome.completedBookName ?? state.pendingCompletedBook,
          pendingStreakCelebration: outcome.didIncrementToday
            ? {
                previousStreak: outcome.previousStreak,
                currentStreak: outcome.streak.currentStreak,
                longestStreak: outcome.streak.longestStreak,
                isNewRecord: outcome.isNewRecord,
                unlockedTier: outcome.unlockedTier,
                currentTier: progress.currentTier,
                nextTier: progress.nextTier,
              }
            : state.pendingStreakCelebration,
        }));

        // Tự động đồng bộ nhắc nhở thông minh để hủy nhắc tối & cảnh báo giữ chuỗi hôm nay khi đã hoàn thành đọc
        const settings = useSettingsStore.getState();
        if (settings.reminderEnabled || settings.eveningReminderEnabled) {
          void syncSmartReminders({
            morningEnabled: settings.reminderEnabled,
            morningHour: settings.reminderHour,
            morningMinute: settings.reminderMinute,
            eveningEnabled: settings.eveningReminderEnabled,
            eveningHour: settings.eveningReminderHour,
            eveningMinute: settings.eveningReminderMinute,
            streakWarningEnabled: settings.streakWarningEnabled,
            todayReadCompleted: outcome.streak.todayReadCompleted,
            currentStreak: outcome.streak.currentStreak,
          });
        }

        return outcome;
      },

      setStreakModalBlocked: (streakModalBlocked) => set({ streakModalBlocked }),

      dismissStreakCelebration: () => set({ pendingStreakCelebration: null }),

      clearPendingCompletedBook: () => set({ pendingCompletedBook: null }),

      bumpDomain: (domain) =>
        set((state) => ({
          revisions: {
            ...state.revisions,
            [domain]: state.revisions[domain] + 1,
          },
          dataRevision: state.dataRevision + 1,
        })),

      bumpAllDomains: () =>
        set((state) => ({
          revisions: {
            highlights: state.revisions.highlights + 1,
            verses: state.revisions.verses + 1,
            notes: state.revisions.notes + 1,
            sermons: state.revisions.sermons + 1,
            streak: state.revisions.streak + 1,
            profile: state.revisions.profile + 1,
            journal: state.revisions.journal + 1,
          },
          dataRevision: state.dataRevision + 1,
        })),

      setShareDraft: (shareDraft) => set({ shareDraft }),
    }),
    {
      name: "trung-tin-reader-v1",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Chỉ lưu sách & chương; không lưu verse cũ gây nhảy câu về sau
        currentPosition: {
          bookId: state.currentPosition.bookId,
          chapter: state.currentPosition.chapter,
          verse: 1,
        },
      }),
    }
  )
);
