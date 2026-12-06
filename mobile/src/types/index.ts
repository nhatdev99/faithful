/**
 * Core domain types for Faithful (Trung Tín) Mobile — 100% Offline & Sync-Ready (Schema v2)
 */

export interface Verse {
  verse: number;
  text: string;
}

export interface Section {
  id?: number;
  title: string | null;
  verses: Verse[];
}

export interface Chapter {
  bookId: string;
  bookName: string;
  chapter: number;
  sections: Section[];
}

export interface BookMeta {
  bookId: string;
  bookName: string;
  shortName: string;
  testament: "old" | "new";
  totalChapters: number;
  order: number;
}

export interface SearchResult {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  snippet?: string;
}

export interface CitationMatch {
  bookId: string;
  bookName: string;
  chapter: number;
  verse?: number;
  endVerse?: number;
  reference: string;
}

export interface ReadingPosition {
  bookId: string;
  chapter: number;
  verse: number;
}

export interface PendingScrollTarget {
  bookId: string;
  chapter: number;
  verse: number;
  requestId: number;
}

export interface ReadingHistoryEntry {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  readDate: string; // YYYY-MM-DD (local time)
  timestamp: string; // ISO 8601
  updatedAt?: string;
  deletedAt?: string | null;
}

export type HighlightColorId = "gold" | "sage" | "sky" | "rose" | "amber";

export interface Highlight {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  selectionText: string;
  color: HighlightColorId;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface Note {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface VerseCollection {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  collectionName: string;
  pinned: boolean;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface VerseReference {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
}

export interface Sermon {
  id: string;
  title: string;
  description: string;
  content: string;
  verseReferences: VerseReference[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface LocalProfile {
  name: string;
  bio: string;
  location: string;
  avatarUri: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Streak {
  currentStreak: number;
  longestStreak: number;
  totalReadDays: number;
  lastReadDate: string | null; // YYYY-MM-DD (local time)
  todayReadCompleted: boolean;
}

export type ArmorTierId =
  | "none"
  | "strength"
  | "belt"
  | "breastplate"
  | "shoes"
  | "shield"
  | "helmet"
  | "sword"
  | "watchful"
  | "full_armor";

export interface ArmorTier {
  id: ArmorTierId;
  level: number;
  minDays: number;
  name: string;
  shortName: string;
  subtitle: string;
  verseRef: string;
  bookId: string;
  chapter: number;
  verse: number;
  verseText: string;
}

export interface StreakCelebrationEvent {
  previousStreak: number;
  currentStreak: number;
  longestStreak: number;
  isNewRecord: boolean;
  unlockedTier: ArmorTier | null;
  currentTier: ArmorTier | null;
  nextTier: ArmorTier | null;
}

export interface RecordReadingResult {
  streak: Streak;
  didIncrementToday: boolean;
  didRecordNewChapter: boolean;
  previousStreak: number;
  isNewRecord: boolean;
  unlockedTier: ArmorTier | null;
}

export interface DailyReadingStat {
  dateKey: string; // YYYY-MM-DD
  label: string; // CN, T2, ..., Nay
  chaptersCount: number;
  isToday: boolean;
}

export interface VerseOfDay {
  dateKey: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  reference: string;
}

export type ThemeMode = "light" | "sepia" | "dark";
export type ReadingLayoutMode = "continuous" | "verse";

export type SeasonalThemeId =
  | "default"
  | "new_year"
  | "passion"
  | "easter"
  | "pentecost"
  | "thanksgiving"
  | "christmas";

export type SeasonalThemePreference = "auto" | SeasonalThemeId;

export type SeasonEffectIntensity = "off" | "subtle" | "festive";

export type SeasonalMotifKind =
  | "none"
  | "blossom"
  | "cross"
  | "sunrise"
  | "flame"
  | "wheat"
  | "star_snow";

export type ShareRatio = "1:1" | "4:5" | "9:16";
export type ShareTemplateId =
  | "seasonal"
  | "ivory"
  | "navy"
  | "gold"
  | "olive"
  | "night"
  | "photo";
export type ShareTextAlign = "left" | "center";
export type ShareDateFormat = "compact" | "full";
export type ShareFontScale = "small" | "medium" | "large";

export interface ShareVerseItem {
  verse: number;
  text: string;
}

export interface ShareVersePayload {
  bookId: string;
  bookName: string;
  chapter: number;
  verses: ShareVerseItem[];
}

export interface DataDomainRevisions {
  highlights: number;
  verses: number;
  notes: number;
  sermons: number;
  streak: number;
  profile: number;
}

export interface BackupPayload {
  app: "trung-tin-offline";
  version: 1 | 2;
  exportedAt: string;
  deviceId?: string;
  data: {
    profile: LocalProfile | null;
    streak: Streak | null;
    readingHistory: ReadingHistoryEntry[];
    highlights: Highlight[];
    notes: Note[];
    verseCollections: VerseCollection[];
    sermons: Sermon[];
  };
}
