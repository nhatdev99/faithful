import AsyncStorage from "@react-native-async-storage/async-storage";
import { SermonCoverPresetId, VerseReference } from "../types";

export interface SermonAutoDraft {
  sermonId: string | null;
  title: string;
  description: string;
  speaker: string;
  sermonDate: string | null;
  coverImageUri: string | null;
  coverPreset: SermonCoverPresetId | null;
  contentHtml: string;
  verseReferences: VerseReference[];
  tags: string[];
  savedAt: string;
}

const DRAFT_KEY_PREFIX = "faithful.sermon_draft.v1.";

export function getSermonDraftKey(sermonId?: string | null): string {
  return `${DRAFT_KEY_PREFIX}${sermonId ? sermonId : "new"}`;
}

export async function saveSermonAutoDraft(
  draft: SermonAutoDraft
): Promise<void> {
  try {
    const key = getSermonDraftKey(draft.sermonId);
    await AsyncStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // Bỏ qua lỗi bộ nhớ tạm để không gián đoạn khi đang gõ
  }
}

export async function loadSermonAutoDraft(
  sermonId?: string | null
): Promise<SermonAutoDraft | null> {
  try {
    const key = getSermonDraftKey(sermonId);
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SermonAutoDraft>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.savedAt !== "string") {
      return null;
    }
    return {
      sermonId: parsed.sermonId ?? null,
      title: String(parsed.title ?? ""),
      description: String(parsed.description ?? ""),
      speaker: String(parsed.speaker ?? ""),
      sermonDate: parsed.sermonDate ?? null,
      coverImageUri: parsed.coverImageUri ?? null,
      coverPreset: parsed.coverPreset ?? null,
      contentHtml: String(parsed.contentHtml ?? ""),
      verseReferences: Array.isArray(parsed.verseReferences)
        ? parsed.verseReferences
        : [],
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export async function clearSermonAutoDraft(
  sermonId?: string | null
): Promise<void> {
  try {
    const key = getSermonDraftKey(sermonId);
    await AsyncStorage.removeItem(key);
  } catch {
    // ignore
  }
}
