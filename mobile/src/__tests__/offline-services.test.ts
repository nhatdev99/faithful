/// <reference types="node" />
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { setContentDbForTesting } from "../db/content-db";
import { runUserDbMigrations } from "../db/migrations";
import { setUserDbForTesting } from "../db/user-db";
import {
  clearBibleCache,
  getChapter,
  getVerse,
  getVersesRange,
} from "../services/bible-service";
import {
  getAllHighlights,
  getHighlightsByChapter,
  removeHighlightsForVerses,
  upsertHighlights,
} from "../services/highlight-service";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
} from "../services/note-service";
import { searchBible } from "../services/search-service";
import {
  createSermon,
  deleteSermon,
  getSermons,
  updateSermon,
} from "../services/sermon-service";
import {
  getLast7DaysStats,
  getStreak,
  getUniqueChaptersReadCount,
  recordReadingSession,
} from "../services/streak-service";
import {
  deleteVerseCollection,
  getVerseCollections,
  saveManyVersesToCollection,
  saveVerseToCollection,
  toggleVersePin,
} from "../services/verse-collection-service";
import { getVerseOfDay } from "../services/verse-of-day-service";
import { createNodeSqliteAdapter } from "./sqlite-test-helper";

// Import backup service after mocks
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackup,
} from "../services/backup-service";

vi.mock("expo-sqlite", () => ({}));
vi.mock("expo-file-system", () => ({
  File: class {},
  Directory: class {},
  Paths: { cache: "", document: "" },
}));
vi.mock("expo-sharing", () => ({}));
vi.mock("expo-document-picker", () => ({}));

const BIBLE_DB_PATH = path.resolve(
  __dirname,
  "../../assets/db/bible_content.db"
);

describe("Offline SQLite services (bible_content.db + user_data.db)", () => {
  let contentHandle: ReturnType<typeof createNodeSqliteAdapter>;
  let userHandle: ReturnType<typeof createNodeSqliteAdapter>;

  beforeAll(() => {
    contentHandle = createNodeSqliteAdapter(BIBLE_DB_PATH);
    setContentDbForTesting(contentHandle.adapter);
  });

  afterAll(() => {
    setContentDbForTesting(null);
    setUserDbForTesting(null);
    contentHandle.close();
  });

  beforeEach(async () => {
    clearBibleCache();
    if (userHandle) {
      userHandle.close();
    }
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);
  });

  it("reads chapters, sections, and verses from pre-built bible_content.db", async () => {
    const john3 = await getChapter("gi", 3);
    expect(john3).not.toBeNull();
    expect(john3?.bookName).toBe("Giăng");
    expect(john3?.chapter).toBe(3);

    const john316 = await getVerse("gi", 3, 16);
    expect(john316?.text).toContain("Đức Chúa Trời yêu thương thế gian");

    const psalm23 = await getVersesRange("thi", 23, 1, 3);
    expect(psalm23).toHaveLength(3);
  });

  it("supports FTS5 accented & unaccented search plus citation parsing", async () => {
    const accented = await searchBible("chăn giữ tôi");
    expect(accented.results.length).toBeGreaterThan(0);

    const unaccented = await searchBible("chan giu toi");
    expect(unaccented.results.length).toBeGreaterThan(0);

    const citation = await searchBible("Giăng 3:16");
    expect(citation.citation?.bookId).toBe("gi");
    expect(citation.citation?.chapter).toBe(3);
    expect(citation.citation?.verse).toBe(16);
  });

  it("generates deterministic Verse of the Day offline for the same local date", async () => {
    const date = new Date(2026, 11, 5, 8, 0, 0);
    const first = await getVerseOfDay(date);
    const second = await getVerseOfDay(new Date(2026, 11, 5, 22, 30, 0));

    expect(first.dateKey).toBe("2026-12-05");
    expect(first.reference).toBe(second.reference);
    expect(first.text).toBe(second.text);
    expect(first.text.length).toBeGreaterThan(5);
  });

  it("tracks Streak accurately across consecutive days, same day, and skipped days", async () => {
    const day1 = new Date(2026, 11, 1, 9, 0, 0);
    const day1Later = new Date(2026, 11, 1, 20, 0, 0);
    const day2 = new Date(2026, 11, 2, 7, 30, 0);
    const day5 = new Date(2026, 11, 5, 8, 0, 0);

    const s1 = await recordReadingSession("sa", 1, day1);
    expect(s1.currentStreak).toBe(1);
    expect(s1.totalReadDays).toBe(1);

    // Same day again: streak stays 1, but unique chapter count increases to 2
    const s1b = await recordReadingSession("sa", 2, day1Later);
    expect(s1b.currentStreak).toBe(1);
    expect(s1b.totalReadDays).toBe(1);
    expect(await getUniqueChaptersReadCount()).toBe(2);

    // Next day: streak increments to 2
    const s2 = await recordReadingSession("gi", 3, day2);
    expect(s2.currentStreak).toBe(2);
    expect(s2.longestStreak).toBe(2);
    expect(s2.totalReadDays).toBe(2);

    // After skipping days: reading resumes at streak 1, keeping longestStreak 2
    const beforeDay5 = await getStreak(day5);
    expect(beforeDay5.currentStreak).toBe(0);
    expect(beforeDay5.longestStreak).toBe(2);

    const s5 = await recordReadingSession("thi", 23, day5);
    expect(s5.currentStreak).toBe(1);
    expect(s5.longestStreak).toBe(2);
    expect(s5.totalReadDays).toBe(3);

    const chart = await getLast7DaysStats(day5);
    expect(chart).toHaveLength(7);
    expect(chart[6].isToday).toBe(true);
    expect(chart[6].chaptersCount).toBe(1);
  });

  it("manages highlights, notes, verse collections, sermons, and backup/restore", async () => {
    // Highlights
    await upsertHighlights(
      "gi",
      3,
      [{ verse: 16, text: "Vì Đức Chúa Trời yêu thương thế gian" }],
      "gold"
    );
    expect(await getHighlightsByChapter("gi", 3)).toHaveLength(1);
    await upsertHighlights(
      "gi",
      3,
      [{ verse: 16, text: "Vì Đức Chúa Trời yêu thương thế gian" }],
      "sage"
    );
    const hls = await getAllHighlights("sage");
    expect(hls).toHaveLength(1);

    // Notes
    const note = await createNote({
      bookId: "gi",
      chapter: 3,
      verse: 16,
      title: "Tình yêu của Chúa",
      content: "Suy ngẫm buổi sáng",
    });
    expect(await getNotes()).toHaveLength(1);
    await updateNote(note.id, {
      bookId: "gi",
      chapter: 3,
      verse: 16,
      title: "Tình yêu trọn vẹn",
      content: "Nội dung đã cập nhật",
    });
    expect((await getNotes())[0].title).toBe("Tình yêu trọn vẹn");

    // Verse Collections
    const saved = await saveVerseToCollection({
      bookId: "thi",
      chapter: 23,
      verse: 1,
      text: "Đức Giê-hô-va là Đấng chăn giữ tôi",
      collectionName: "Bình an",
      tags: ["an ủi"],
    });
    expect(saved.alreadyExisted).toBe(false);
    await toggleVersePin(saved.item.id);
    const batch = await saveManyVersesToCollection("thi", 23, [
      { verse: 1, text: "Đức Giê-hô-va là Đấng chăn giữ tôi" },
      { verse: 2, text: "Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi" },
    ]);
    expect(batch.addedCount).toBe(2); // "Yêu thích" vs "Bình an"

    // Sermons
    const sermon = await createSermon({
      title: "Sống đức tin mỗi ngày",
      description: "Dàn ý buổi nhóm",
      content: "1. Tin cậy Chúa\n2. Bước đi trong sự sáng",
      verseReferences: [{ bookId: "gi", chapter: 3, verse: 16 }],
      tags: ["đức tin"],
    });
    await updateSermon(sermon.id, {
      title: "Sống đức tin vững vàng",
      description: "Dàn ý buổi nhóm",
      content: sermon.content,
      verseReferences: sermon.verseReferences,
      tags: ["đức tin", "hy vọng"],
    });
    expect((await getSermons())[0].tags).toContain("hy vọng");

    // Backup & Restore roundtrip
    const payload = await buildBackupPayload();
    const serialized = JSON.stringify(payload);
    const validated = parseAndValidateBackup(serialized);

    // Wipe items manually, then restore
    await deleteNote(note.id);
    await deleteSermon(sermon.id);
    await deleteVerseCollection(saved.item.id);
    await removeHighlightsForVerses("gi", 3, [16]);

    expect(await getNotes()).toHaveLength(0);
    expect(await getSermons()).toHaveLength(0);

    const summary = await applyBackupPayload(validated, "replace");
    expect(summary.notes).toBe(1);
    expect(summary.sermons).toBe(1);
    expect(summary.highlights).toBe(1);
    expect((await getVerseCollections()).length).toBeGreaterThanOrEqual(3);

    // Merge mode keeps newly created local note alongside restored backup notes
    await createNote({
      bookId: "ro",
      chapter: 8,
      verse: 28,
      title: "Ghi chú mới trên máy",
      content: "Mọi sự hiệp lại làm ích",
    });
    await applyBackupPayload(validated, "merge");
    expect((await getNotes()).length).toBe(2);

    // Rejects invalid backup files cleanly
    expect(() => parseAndValidateBackup("not-json")).toThrow();
    expect(() =>
      parseAndValidateBackup(JSON.stringify({ app: "other", version: 1, data: {} }))
    ).toThrow();
  });
});
