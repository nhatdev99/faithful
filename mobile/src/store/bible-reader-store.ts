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
import {
  getStreak,
  recordReadingSessionWithOutcome,
} from "../services/streak-service";
import {
  Chapter,
  Highlight,
  HighlightColorId,
  ReadingPosition,
  ShareVersePayload,
  Streak,
  StreakCelebrationEvent,
} from "../types";

const DEFAULT_POSITION: ReadingPosition = {
  bookId: "sa",
  chapter: 1,
  verse: 1,
};

export interface BibleReaderState {
  currentPosition: ReadingPosition;
  currentChapterData: Chapter | null;
  chapterHighlights: Record<number, Highlight>;
  isLoading: boolean;
  streak: Streak | null;
  /** Sự kiện chúc mừng chuỗi ngày đọc chờ hiển thị (tối đa 1 lần/ngày) */
  pendingStreakCelebration: StreakCelebrationEvent | null;
  /** Tạm trì hoãn bật modal chúc mừng khi người dùng đang chọn câu hoặc mở hộp thoại khác */
  streakModalBlocked: boolean;
  /** Tăng mỗi khi dữ liệu cá nhân thay đổi để các tab tự làm mới đồng bộ */
  dataRevision: number;
  /** Payload câu Kinh Thánh đang mở trong màn hình Tạo ảnh chia sẻ */
  shareDraft: ShareVersePayload | null;

  loadChapterData: () => Promise<void>;
  refreshChapterHighlights: () => Promise<void>;
  goTo: (bookId: string, chapter: number, verse?: number) => Promise<void>;
  nextChapter: () => Promise<void>;
  prevChapter: () => Promise<void>;
  highlightVerses: (
    verses: { verse: number; text: string }[],
    color: HighlightColorId
  ) => Promise<void>;
  clearVerseHighlights: (verseNumbers: number[]) => Promise<void>;
  loadStreak: () => Promise<void>;
  recordReading: () => Promise<void>;
  setStreakModalBlocked: (blocked: boolean) => void;
  dismissStreakCelebration: () => void;
  bumpDataRevision: () => void;
  setShareDraft: (payload: ShareVersePayload | null) => void;
}

function toHighlightMap(list: Highlight[]): Record<number, Highlight> {
  const map: Record<number, Highlight> = {};
  for (const item of list) {
    map[item.verse] = item;
  }
  return map;
}

export const useBibleReaderStore = create<BibleReaderState>()(
  persist(
    (set, get) => ({
      currentPosition: DEFAULT_POSITION,
      currentChapterData: null,
      chapterHighlights: {},
      isLoading: false,
      streak: null,
      pendingStreakCelebration: null,
      streakModalBlocked: false,
      dataRevision: 0,
      shareDraft: null,

      loadChapterData: async () => {
        const { currentPosition } = get();
        set({ isLoading: true });

        try {
          const [chapterData, highlights] = await Promise.all([
            getChapter(currentPosition.bookId, currentPosition.chapter),
            getHighlightsByChapter(
              currentPosition.bookId,
              currentPosition.chapter
            ),
          ]);

          set({
            currentChapterData: chapterData,
            chapterHighlights: toHighlightMap(highlights),
            isLoading: false,
          });
        } catch (error) {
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
        set({ chapterHighlights: toHighlightMap(highlights) });
      },

      goTo: async (bookId, chapter, verse = 1) => {
        const meta = getBookMeta(bookId);
        if (!meta || chapter < 1 || chapter > meta.totalChapters) return;

        set({
          currentPosition: { bookId, chapter, verse },
        });

        await get().loadChapterData();
      },

      nextChapter: async () => {
        const { currentPosition } = get();
        const next = getNextChapterPosition(
          currentPosition.bookId,
          currentPosition.chapter
        );
        if (!next) return;

        set({
          currentPosition: { bookId: next.bookId, chapter: next.chapter, verse: 1 },
        });

        await get().loadChapterData();
        await get().recordReading();
      },

      prevChapter: async () => {
        const { currentPosition } = get();
        const prev = getPrevChapterPosition(
          currentPosition.bookId,
          currentPosition.chapter
        );
        if (!prev) return;

        set({
          currentPosition: { bookId: prev.bookId, chapter: prev.chapter, verse: 1 },
        });

        await get().loadChapterData();
        await get().recordReading();
      },

      highlightVerses: async (verses, color) => {
        const { currentPosition } = get();
        await upsertHighlights(
          currentPosition.bookId,
          currentPosition.chapter,
          verses,
          color
        );
        await get().refreshChapterHighlights();
        get().bumpDataRevision();
      },

      clearVerseHighlights: async (verseNumbers) => {
        const { currentPosition } = get();
        await removeHighlightsForVerses(
          currentPosition.bookId,
          currentPosition.chapter,
          verseNumbers
        );
        await get().refreshChapterHighlights();
        get().bumpDataRevision();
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

        set((state) => ({
          streak: outcome.streak,
          dataRevision: state.dataRevision + 1,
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
      },

      setStreakModalBlocked: (streakModalBlocked) => set({ streakModalBlocked }),

      dismissStreakCelebration: () => set({ pendingStreakCelebration: null }),

      bumpDataRevision: () =>
        set((state) => ({ dataRevision: state.dataRevision + 1 })),

      setShareDraft: (shareDraft) => set({ shareDraft }),
    }),
    {
      name: "trung-tin-reader-v1",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentPosition: state.currentPosition,
      }),
    }
  )
);
