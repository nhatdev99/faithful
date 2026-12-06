import { getUserDb } from "../db/user-db";
import { Note } from "../types";
import { generateLocalId } from "../utils/id";

interface NoteRow {
  id: string;
  book_id: string;
  chapter: number;
  verse: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

function mapNote(row: NoteRow): Note {
  return {
    id: row.id,
    bookId: row.book_id,
    chapter: row.chapter,
    verse: row.verse,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getNotes(limit?: number): Promise<Note[]> {
  const db = await getUserDb();
  const rows = limit
    ? await db.getAllAsync<NoteRow>(
        `SELECT id, book_id, chapter, verse, title, content, created_at, updated_at
         FROM notes
         WHERE deleted_at IS NULL
         ORDER BY updated_at DESC
         LIMIT ?`,
        limit
      )
    : await db.getAllAsync<NoteRow>(
        `SELECT id, book_id, chapter, verse, title, content, created_at, updated_at
         FROM notes
         WHERE deleted_at IS NULL
         ORDER BY updated_at DESC`
      );
  return rows.map(mapNote);
}

export async function getNoteById(id: string): Promise<Note | null> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<NoteRow>(
    `SELECT id, book_id, chapter, verse, title, content, created_at, updated_at
     FROM notes
     WHERE id = ? AND deleted_at IS NULL`,
    id
  );
  return row ? mapNote(row) : null;
}

export async function createNote(input: {
  bookId: string;
  chapter: number;
  verse: number;
  title: string;
  content: string;
}): Promise<Note> {
  const db = await getUserDb();
  const id = generateLocalId("note");
  const nowIso = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO notes (id, book_id, chapter, verse, title, content, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    id,
    input.bookId,
    input.chapter,
    input.verse,
    input.title.trim(),
    input.content.trim(),
    nowIso,
    nowIso
  );

  return {
    id,
    bookId: input.bookId,
    chapter: input.chapter,
    verse: input.verse,
    title: input.title.trim(),
    content: input.content.trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function updateNote(
  id: string,
  updates: {
    bookId: string;
    chapter: number;
    verse: number;
    title: string;
    content: string;
  }
): Promise<Note | null> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();

  await db.runAsync(
    `UPDATE notes
     SET book_id = ?, chapter = ?, verse = ?, title = ?, content = ?, updated_at = ?
     WHERE id = ? AND deleted_at IS NULL`,
    updates.bookId,
    updates.chapter,
    updates.verse,
    updates.title.trim(),
    updates.content.trim(),
    nowIso,
    id
  );

  return getNoteById(id);
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();
  await db.runAsync(
    "UPDATE notes SET deleted_at = ?, updated_at = ? WHERE id = ?",
    nowIso,
    nowIso,
    id
  );
}

export async function getNotesCount(): Promise<number> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM notes WHERE deleted_at IS NULL"
  );
  return row?.total ?? 0;
}
