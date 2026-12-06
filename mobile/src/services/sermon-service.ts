import { getUserDb } from "../db/user-db";
import { Sermon, VerseReference } from "../types";
import { generateLocalId } from "../utils/id";

interface SermonRow {
  id: string;
  title: string;
  description: string;
  content: string;
  verse_references_json: string;
  tags_json: string;
  created_at: string;
  updated_at: string;
}

function parseRefs(raw: string | null | undefined): VerseReference[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r.bookId === "string" && Number(r.chapter) > 0)
      .map((r) => ({
        bookId: String(r.bookId),
        chapter: Number(r.chapter),
        verse: Number(r.verse || 1),
        endVerse: r.endVerse ? Number(r.endVerse) : undefined,
      }));
  } catch {
    return [];
  }
}

function parseTags(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((v) => String(v).trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function mapSermon(row: SermonRow): Sermon {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    verseReferences: parseRefs(row.verse_references_json),
    tags: parseTags(row.tags_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getSermons(): Promise<Sermon[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<SermonRow>(
    `SELECT id, title, description, content, verse_references_json, tags_json, created_at, updated_at
     FROM sermons
     WHERE deleted_at IS NULL
     ORDER BY updated_at DESC`
  );
  return rows.map(mapSermon);
}

export async function getSermonById(id: string): Promise<Sermon | null> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<SermonRow>(
    `SELECT id, title, description, content, verse_references_json, tags_json, created_at, updated_at
     FROM sermons
     WHERE id = ? AND deleted_at IS NULL`,
    id
  );
  return row ? mapSermon(row) : null;
}

export async function createSermon(input: {
  title: string;
  description?: string;
  content: string;
  verseReferences?: VerseReference[];
  tags?: string[];
}): Promise<Sermon> {
  const db = await getUserDb();
  const id = generateLocalId("sermon");
  const nowIso = new Date().toISOString();
  const refs = input.verseReferences ?? [];
  const tags = (input.tags ?? []).map((t) => t.trim()).filter(Boolean);

  await db.runAsync(
    `INSERT INTO sermons (id, title, description, content, verse_references_json, tags_json, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    id,
    input.title.trim(),
    (input.description ?? "").trim(),
    input.content.trim(),
    JSON.stringify(refs),
    JSON.stringify(tags),
    nowIso,
    nowIso
  );

  return {
    id,
    title: input.title.trim(),
    description: (input.description ?? "").trim(),
    content: input.content.trim(),
    verseReferences: refs,
    tags,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function updateSermon(
  id: string,
  updates: {
    title: string;
    description?: string;
    content: string;
    verseReferences?: VerseReference[];
    tags?: string[];
  }
): Promise<Sermon | null> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();
  const refs = updates.verseReferences ?? [];
  const tags = (updates.tags ?? []).map((t) => t.trim()).filter(Boolean);

  await db.runAsync(
    `UPDATE sermons
     SET title = ?, description = ?, content = ?, verse_references_json = ?, tags_json = ?, updated_at = ?
     WHERE id = ? AND deleted_at IS NULL`,
    updates.title.trim(),
    (updates.description ?? "").trim(),
    updates.content.trim(),
    JSON.stringify(refs),
    JSON.stringify(tags),
    nowIso,
    id
  );

  return getSermonById(id);
}

export async function deleteSermon(id: string): Promise<void> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();
  await db.runAsync(
    "UPDATE sermons SET deleted_at = ?, updated_at = ? WHERE id = ?",
    nowIso,
    nowIso,
    id
  );
}
