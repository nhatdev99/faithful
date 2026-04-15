// Streak service – API implementation (Phase 4)
import { Streak } from "../types/streak";
import { ReadingPosition } from "../types/bible";

const API_BASE = "/api/streak";

/** Get current streak for a user */
export async function getStreak(userId: string): Promise<Streak | null> {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      console.error("Failed to fetch streak:", response.statusText);
      return null;
    }
    const streak: Streak = await response.json();
    return streak;
  } catch (error) {
    console.error("Error fetching streak:", error);
    return null;
  }
}

/** Record a valid reading session and update streak */
export async function recordReading(userId: string, position: ReadingPosition): Promise<Streak | null> {
  try {
    // For now, assume any reading is valid. In future, check duration, verses read, etc.
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "record_reading" }),
    });
    if (!response.ok) {
      console.error("Failed to record reading:", response.statusText);
      return null;
    }
    const streak: Streak = await response.json();
    return streak;
  } catch (error) {
    console.error("Error recording reading:", error);
    return null;
  }
}
