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

export type SermonStatus = "draft" | "published";
export type SermonContentFormat = "markdown" | "html";
export type SermonCoverPresetId =
  | "dawn_grace"
  | "midnight_sanctuary"
  | "warm_parchment"
  | "olive_garden"
  | "golden_chapel"
  | "living_waters";

export interface Sermon {
  id: string;
  title: string;
  description: string;
  content: string;
  contentFormat: SermonContentFormat;
  coverImageUri: string | null;
  coverPreset: SermonCoverPresetId | null;
  speaker: string;
  sermonDate: string | null; // YYYY-MM-DD
  status: SermonStatus;
  isPinned: boolean;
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
  completedBookName?: string | null;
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

export type DevotionMoodId =
  | "peaceful"
  | "grateful"
  | "tired"
  | "anxious"
  | "seeking";

export interface DevotionCheckin {
  id: string;
  checkinDate: string; // YYYY-MM-DD
  mood: DevotionMoodId;
  gratitudeText: string;
  verseBookId?: string | null;
  verseChapter?: number | null;
  verseNumber?: number | null;
  verseText?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface GraceDayEntry {
  id: string;
  graceDate: string; // YYYY-MM-DD
  reason: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface GraceShieldStatus {
  enabled: boolean;
  available: boolean;
  cooldownDaysRemaining: number;
  lastUsedDate: string | null;
  totalUsed: number;
  bonusShields: number;
  totalAvailableShields: number;
}

export interface InviteRewardState {
  myInviteCode: string;
  redeemedInviteCode: string | null;
  redeemedAt: string | null;
  bonusShields: number;
}

export interface HeatmapDayCell {
  dateKey: string;
  level: 0 | 1 | 2 | 3;
  chaptersCount: number;
  hasCheckin: boolean;
  notesCount: number;
  highlightsCount: number;
  sermonsCount: number;
  isGraceDay: boolean;
  isToday: boolean;
}

export interface DailyDiarySnapshot {
  dateKey: string;
  checkin: DevotionCheckin | null;
  chaptersRead: ReadingHistoryEntry[];
  highlights: Highlight[];
  notes: Note[];
  sermons: Sermon[];
  hasGraceShield: boolean;
}

export interface BookReadingProgress {
  bookId: string;
  bookName: string;
  shortName: string;
  testament: "old" | "new";
  order: number;
  totalChapters: number;
  readChapters: number[];
  completedCount: number;
  percent: number;
  isCompleted: boolean;
  nextUnreadChapter: number;
}

export interface FaithfulMemory {
  id: string;
  kind: "checkin" | "note" | "highlight" | "sermon";
  dateKey: string;
  relativeLabel: string;
  title: string;
  excerpt: string;
  reference?: string | null;
  bookId?: string | null;
  chapter?: number | null;
  verse?: number | null;
}

export type ShareRatio = "1:1" | "4:5" | "9:16";
export type ShareTemplateId =
  | "seasonal"
  | "ivory"
  | "navy"
  | "gold"
  | "olive"
  | "night"
  | "unsplash"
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
  journal: number;
}

export interface BackupPayload {
  app: "trung-tin-offline";
  version: 1 | 2 | 3 | 4 | 5;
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
    devotionCheckins?: DevotionCheckin[];
    graceDays?: GraceDayEntry[];
    inviteState?: InviteRewardState;
  };
}
