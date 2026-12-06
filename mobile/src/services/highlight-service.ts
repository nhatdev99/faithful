import { getUserDb } from "../db/user-db";
import { Highlight, HighlightColorId } from "../types";
import { generateLocalId } from "../utils/id";

interface HighlightRow {
  id: string;
  book_id: string;
  chapter: number;
  verse: number;
  selection_text: string;
  color: string;
  created_at: string;
}

const VALID_COLORS = new Set<HighlightColorId>([
  "gold",
  "sage",
  "sky",
  "rose",
  "amber",
]);

function normalizeColor(raw: string | null | undefined): HighlightColorId {
  if (raw && VALID_COLORS.has(raw as HighlightColorId)) {
    return raw as HighlightColorId;
  }
  return "gold";
}

function mapHighlight(row: HighlightRow): Highlight {
  return {
    id: row.id,
    bookId: row.book_id,
    chapter: row.chapter,
    verse: row.verse,
    selectionText: row.selection_text,
    color: normalizeColor(row.color),
    createdAt: row.created_at,
  };
}

export async function getAllHighlights(colorFilter?: HighlightColorId): Promise<Highlight[]> {
  const db = await getUserDb();
  const rows = colorFilter
    ? await db.getAllAsync<HighlightRow>(
        `SELECT id, book_id, chapter, verse, selection_text, color, created_at
         FROM highlights
         WHERE color = ?
         ORDER BY created_at DESC`,
        colorFilter
      )
    : await db.getAllAsync<HighlightRow>(
        `SELECT id, book_id, chapter, verse, selection_text, color, created_at
         FROM highlights
         ORDER BY created_at DESC`
      );

  return rows.map(mapHighlight);
}

export async function getHighlightsByChapter(
  bookId: string,
  chapter: number
): Promise<Highlight[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<HighlightRow>(
    `SELECT id, book_id, chapter, verse, selection_text, color, created_at
     FROM highlights
     WHERE book_id = ? AND chapter = ?
     ORDER BY verse ASC`,
    bookId,
    chapter
  );

  return rows.map(mapHighlight);
}

export async function upsertHighlights(
  bookId: string,
  chapter: number,
  verses: { verse: number; text: string }[],
  color: HighlightColorId
): Promise<void> {
  if (verses.length === 0) return;
  const db = await getUserDb();
  const nowIso = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    for (const v of verses) {
      await db.runAsync(
        `INSERT INTO highlights (id, book_id, chapter, verse, selection_text, color, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(book_id, chapter, verse)
         DO UPDATE SET color = excluded.color, selection_text = excluded.selection_text`,
        generateLocalId("hl"),
        bookId,
        chapter,
        v.verse,
        v.text,
        color,
        nowIso
      );
    }
  });
}

export async function removeHighlightsForVerses(
  bookId: string,
  chapter: number,
  verseNumbers: number[]
): Promise<void> {
  if (verseNumbers.length === 0) return;
  const db = await getUserDb();
  await db.withTransactionAsync(async () => {
    for (const verse of verseNumbers) {
      await db.runAsync(
        "DELETE FROM highlights WHERE book_id = ? AND chapter = ? AND verse = ?",
        bookId,
        chapter,
        verse
      );
    }
  });
}

export async function removeHighlightById(id: string): Promise<void> {
  const db = await getUserDb();
  await db.runAsync("DELETE FROM highlights WHERE id = ?", id);
}

export async function getHighlightsCount(): Promise<number> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM highlights"
  );
  return row?.total ?? 0;
}
