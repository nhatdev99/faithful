import { getUserDb } from "../db/user-db";
import { VerseCollection } from "../types";
import { generateLocalId } from "../utils/id";

interface CollectionRow {
  id: string;
  book_id: string;
  chapter: number;
  verse: number;
  text: string;
  collection_name: string;
  pinned: number;
  tags_json: string;
  created_at: string;
  updated_at?: string | null;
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

function mapCollection(row: CollectionRow): VerseCollection {
  return {
    id: row.id,
    bookId: row.book_id,
    chapter: row.chapter,
    verse: row.verse,
    text: row.text,
    collectionName: row.collection_name || "Yêu thích",
    pinned: row.pinned === 1,
    tags: parseTags(row.tags_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
  };
}

export async function getVerseCollections(
  limit?: number
): Promise<VerseCollection[]> {
  const db = await getUserDb();
  const rows = limit
    ? await db.getAllAsync<CollectionRow>(
        `SELECT id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at, updated_at
         FROM verse_collections
         WHERE deleted_at IS NULL
         ORDER BY pinned DESC, created_at DESC
         LIMIT ?`,
        limit
      )
    : await db.getAllAsync<CollectionRow>(
        `SELECT id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at, updated_at
         FROM verse_collections
         WHERE deleted_at IS NULL
         ORDER BY pinned DESC, created_at DESC`
      );

  return rows.map(mapCollection);
}

export async function saveVerseToCollection(input: {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  collectionName?: string;
  tags?: string[];
}): Promise<{ item: VerseCollection; alreadyExisted: boolean }> {
  const db = await getUserDb();
  const collectionName = input.collectionName?.trim() || "Yêu thích";

  const existing = await db.getFirstAsync<CollectionRow>(
    `SELECT id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at, updated_at
     FROM verse_collections
     WHERE deleted_at IS NULL AND book_id = ? AND chapter = ? AND verse = ? AND collection_name = ?
     LIMIT 1`,
    input.bookId,
    input.chapter,
    input.verse,
    collectionName
  );

  if (existing) {
    return { item: mapCollection(existing), alreadyExisted: true };
  }

  const id = generateLocalId("vc");
  const nowIso = new Date().toISOString();
  const tags = (input.tags ?? []).map((t) => t.trim()).filter(Boolean);

  await db.runAsync(
    `INSERT INTO verse_collections (id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, NULL)`,
    id,
    input.bookId,
    input.chapter,
    input.verse,
    input.text,
    collectionName,
    JSON.stringify(tags),
    nowIso,
    nowIso
  );

  return {
    alreadyExisted: false,
    item: {
      id,
      bookId: input.bookId,
      chapter: input.chapter,
      verse: input.verse,
      text: input.text,
      collectionName,
      pinned: false,
      tags,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  };
}

export async function saveManyVersesToCollection(
  bookId: string,
  chapter: number,
  verses: { verse: number; text: string }[],
  collectionName = "Yêu thích"
): Promise<{ addedCount: number; skippedCount: number }> {
  let addedCount = 0;
  let skippedCount = 0;

  for (const v of verses) {
    const res = await saveVerseToCollection({
      bookId,
      chapter,
      verse: v.verse,
      text: v.text,
      collectionName,
    });
    if (res.alreadyExisted) {
      skippedCount += 1;
    } else {
      addedCount += 1;
    }
  }

  return { addedCount, skippedCount };
}

export async function toggleVersePin(id: string): Promise<boolean> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<{ pinned: number }>(
    "SELECT pinned FROM verse_collections WHERE id = ? AND deleted_at IS NULL",
    id
  );
  if (!row) return false;
  const nextPinned = row.pinned === 1 ? 0 : 1;
  const nowIso = new Date().toISOString();
  await db.runAsync(
    "UPDATE verse_collections SET pinned = ?, updated_at = ? WHERE id = ?",
    nextPinned,
    nowIso,
    id
  );
  return nextPinned === 1;
}

export async function updateVerseCollectionMeta(
  id: string,
  updates: { collectionName?: string; tags?: string[] }
): Promise<void> {
  const db = await getUserDb();
  const current = await db.getFirstAsync<CollectionRow>(
    "SELECT * FROM verse_collections WHERE id = ? AND deleted_at IS NULL",
    id
  );
  if (!current) return;

  const nextName =
    updates.collectionName !== undefined
      ? updates.collectionName.trim() || "Yêu thích"
      : current.collection_name;
  const nextTagsJson =
    updates.tags !== undefined
      ? JSON.stringify(updates.tags.map((t) => t.trim()).filter(Boolean))
      : current.tags_json;
  const nowIso = new Date().toISOString();

  await db.runAsync(
    "UPDATE verse_collections SET collection_name = ?, tags_json = ?, updated_at = ? WHERE id = ?",
    nextName,
    nextTagsJson,
    nowIso,
    id
  );
}

export async function deleteVerseCollection(id: string): Promise<void> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();
  await db.runAsync(
    "UPDATE verse_collections SET deleted_at = ?, updated_at = ? WHERE id = ?",
    nowIso,
    nowIso,
    id
  );
}

export async function getVerseCollectionsCount(): Promise<number> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM verse_collections WHERE deleted_at IS NULL"
  );
  return row?.total ?? 0;
}
