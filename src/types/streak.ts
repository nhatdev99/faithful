// Streak model – aligns with SRS §5.2
export interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  totalReadDays: number;
  lastReadDate: string; // ISO 8601
  lastReadPosition: ReadingPosition;
  todayReadCompleted: boolean;
}

// Re‑use ReadingPosition type from bible types
import { ReadingPosition } from "./bible";
