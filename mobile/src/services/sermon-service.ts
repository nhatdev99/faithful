import { getUserDb } from "../db/user-db";
import {
  Sermon,
  SermonContentFormat,
  SermonCoverPresetId,
  SermonStatus,
  VerseReference,
} from "../types";
import { getLocalDateKey } from "../utils/date-format";
import { generateLocalId } from "../utils/id";

interface SermonRow {
  id: string;
  title: string;
  description: string;
  content: string;
  content_format: string | null;
  cover_image_uri: string | null;
  cover_preset: string | null;
  speaker: string | null;
  sermon_date: string | null;
  status: string | null;
  is_pinned: number | null;
  verse_references_json: string;
  tags_json: string;
  created_at: string;
  updated_at: string;
}

const VALID_PRESETS = new Set<SermonCoverPresetId>([
  "dawn_grace",
  "midnight_sanctuary",
  "warm_parchment",
  "olive_garden",
  "golden_chapel",
  "living_waters",
]);

function parseRefs(raw: string | null | undefined): VerseReference[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r.bookId === "string" && Number(r.chapter) > 0)
      .map((r) => {
        const start = Number(r.verse || 1);
        const end = r.endVerse ? Number(r.endVerse) : undefined;
        return {
          bookId: String(r.bookId),
          chapter: Number(r.chapter),
          verse: start,
          endVerse: end && end > start ? end : undefined,
        };
      });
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

function parsePreset(raw: string | null | undefined): SermonCoverPresetId | null {
  if (!raw) return null;
  return VALID_PRESETS.has(raw as SermonCoverPresetId)
    ? (raw as SermonCoverPresetId)
    : null;
}

function parseStatus(raw: string | null | undefined): SermonStatus {
  return raw === "draft" ? "draft" : "published";
}

function parseContentFormat(raw: string | null | undefined): SermonContentFormat {
  return raw === "html" ? "html" : "markdown";
}

function mapSermon(row: SermonRow): Sermon {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    contentFormat: parseContentFormat(row.content_format),
    coverImageUri: row.cover_image_uri ?? null,
    coverPreset: parsePreset(row.cover_preset),
    speaker: row.speaker ?? "",
    sermonDate: row.sermon_date ?? null,
    status: parseStatus(row.status),
    isPinned: Boolean(row.is_pinned),
    verseReferences: parseRefs(row.verse_references_json),
    tags: parseTags(row.tags_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const SELECT_SERMON_COLUMNS = `
  id, title, description, content, content_format,
  cover_image_uri, cover_preset, speaker, sermon_date,
  status, is_pinned, verse_references_json, tags_json,
  created_at, updated_at
`;

export interface SermonInput {
  title: string;
  description?: string;
  content: string;
  contentFormat?: SermonContentFormat;
  coverImageUri?: string | null;
  coverPreset?: SermonCoverPresetId | null;
  speaker?: string;
  sermonDate?: string | null;
  status?: SermonStatus;
  isPinned?: boolean;
  verseReferences?: VerseReference[];
  tags?: string[];
}

export async function getSermons(): Promise<Sermon[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<SermonRow>(
    `SELECT ${SELECT_SERMON_COLUMNS}
     FROM sermons
     WHERE deleted_at IS NULL
     ORDER BY is_pinned DESC, updated_at DESC`
  );
  return rows.map(mapSermon);
}

export async function getSermonById(id: string): Promise<Sermon | null> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<SermonRow>(
    `SELECT ${SELECT_SERMON_COLUMNS}
     FROM sermons
     WHERE id = ? AND deleted_at IS NULL`,
    id
  );
  return row ? mapSermon(row) : null;
}

export async function createSermon(input: SermonInput): Promise<Sermon> {
  const db = await getUserDb();
  const id = generateLocalId("sermon");
  const nowIso = new Date().toISOString();
  const refs = input.verseReferences ?? [];
  const tags = (input.tags ?? []).map((t) => t.trim()).filter(Boolean);
  const contentFormat: SermonContentFormat = input.contentFormat ?? "html";
  const status: SermonStatus = input.status ?? "published";
  const isPinned = Boolean(input.isPinned);
  const coverImageUri = input.coverImageUri ?? null;
  const coverPreset = coverImageUri ? null : (input.coverPreset ?? null);
  const speaker = (input.speaker ?? "").trim();
  const sermonDate = input.sermonDate ?? getLocalDateKey();

  await db.runAsync(
    `INSERT INTO sermons (
       id, title, description, content, content_format,
       cover_image_uri, cover_preset, speaker, sermon_date,
       status, is_pinned, verse_references_json, tags_json,
       created_at, updated_at, deleted_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    id,
    input.title.trim(),
    (input.description ?? "").trim(),
    input.content.trim(),
    contentFormat,
    coverImageUri,
    coverPreset,
    speaker,
    sermonDate,
    status,
    isPinned ? 1 : 0,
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
    contentFormat,
    coverImageUri,
    coverPreset,
    speaker,
    sermonDate,
    status,
    isPinned,
    verseReferences: refs,
    tags,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function updateSermon(
  id: string,
  updates: SermonInput
): Promise<Sermon | null> {
  const db = await getUserDb();
  const existing = await getSermonById(id);
  if (!existing) return null;

  const nowIso = new Date().toISOString();
  const refs = updates.verseReferences ?? existing.verseReferences;
  const tags =
    updates.tags !== undefined
      ? updates.tags.map((t) => t.trim()).filter(Boolean)
      : existing.tags;
  const contentFormat = updates.contentFormat ?? existing.contentFormat;
  const coverImageUri =
    updates.coverImageUri !== undefined
      ? updates.coverImageUri
      : existing.coverImageUri;
  const coverPreset = coverImageUri
    ? null
    : updates.coverPreset !== undefined
      ? updates.coverPreset
      : existing.coverPreset;
  const speaker =
    updates.speaker !== undefined ? updates.speaker.trim() : existing.speaker;
  const sermonDate =
    updates.sermonDate !== undefined ? updates.sermonDate : existing.sermonDate;
  const status = updates.status ?? existing.status;
  const isPinned =
    updates.isPinned !== undefined ? updates.isPinned : existing.isPinned;

  await db.runAsync(
    `UPDATE sermons
     SET title = ?, description = ?, content = ?, content_format = ?,
         cover_image_uri = ?, cover_preset = ?, speaker = ?, sermon_date = ?,
         status = ?, is_pinned = ?, verse_references_json = ?, tags_json = ?,
         updated_at = ?
     WHERE id = ? AND deleted_at IS NULL`,
    updates.title.trim(),
    (updates.description ?? "").trim(),
    updates.content.trim(),
    contentFormat,
    coverImageUri,
    coverPreset,
    speaker,
    sermonDate,
    status,
    isPinned ? 1 : 0,
    JSON.stringify(refs),
    JSON.stringify(tags),
    nowIso,
    id
  );

  return getSermonById(id);
}

export async function toggleSermonPin(id: string): Promise<boolean> {
  const existing = await getSermonById(id);
  if (!existing) return false;
  const nextPinned = !existing.isPinned;
  const db = await getUserDb();
  const nowIso = new Date().toISOString();

  await db.runAsync(
    `UPDATE sermons SET is_pinned = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL`,
    nextPinned ? 1 : 0,
    nowIso,
    id
  );

  return nextPinned;
}

export async function duplicateSermon(id: string): Promise<Sermon | null> {
  const existing = await getSermonById(id);
  if (!existing) return null;

  return createSermon({
    title: `${existing.title} (Bản sao)`,
    description: existing.description,
    content: existing.content,
    contentFormat: existing.contentFormat,
    coverImageUri: existing.coverImageUri,
    coverPreset: existing.coverPreset,
    speaker: existing.speaker,
    sermonDate: getLocalDateKey(),
    status: "draft",
    isPinned: false,
    verseReferences: existing.verseReferences,
    tags: existing.tags,
  });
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
