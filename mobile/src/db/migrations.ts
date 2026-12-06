import { generateLocalId } from "../utils/id";
import { SqlAdapter } from "./types";

export const USER_DB_SCHEMA_VERSION = 2;

async function hasColumn(
  db: SqlAdapter,
  table: string,
  column: string
): Promise<boolean> {
  const cols = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`
  );
  return cols.some((c) => c.name === column);
}

async function addColumnIfMissing(
  db: SqlAdapter,
  table: string,
  column: string,
  definition: string
): Promise<void> {
  if (!(await hasColumn(db, table, column))) {
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

export async function runUserDbMigrations(db: SqlAdapter): Promise<void> {
  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion >= USER_DB_SCHEMA_VERSION) {
    return;
  }

  const nowIso = new Date().toISOString();

  if (currentVersion < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS local_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT NOT NULL,
        bio TEXT NOT NULL,
        location TEXT NOT NULL,
        avatar_uri TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS streak (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        current_streak INTEGER NOT NULL DEFAULT 0,
        longest_streak INTEGER NOT NULL DEFAULT 0,
        total_read_days INTEGER NOT NULL DEFAULT 0,
        last_read_date TEXT,
        today_read_completed INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS reading_history (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        book_name TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        read_date TEXT NOT NULL,
        timestamp TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_reading_history_date
        ON reading_history(read_date);
      CREATE INDEX IF NOT EXISTS idx_reading_history_timestamp
        ON reading_history(timestamp DESC);

      CREATE TABLE IF NOT EXISTS highlights (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        selection_text TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT 'gold',
        created_at TEXT NOT NULL
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_highlights_unique_verse
        ON highlights(book_id, chapter, verse);
      CREATE INDEX IF NOT EXISTS idx_highlights_chapter
        ON highlights(book_id, chapter);

      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_notes_chapter
        ON notes(book_id, chapter);
      CREATE INDEX IF NOT EXISTS idx_notes_updated
        ON notes(updated_at DESC);

      CREATE TABLE IF NOT EXISTS verse_collections (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        text TEXT NOT NULL,
        collection_name TEXT NOT NULL DEFAULT 'Yêu thích',
        pinned INTEGER NOT NULL DEFAULT 0,
        tags_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_verse_collections_pinned
        ON verse_collections(pinned DESC, created_at DESC);

      CREATE TABLE IF NOT EXISTS sermons (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL,
        verse_references_json TEXT NOT NULL DEFAULT '[]',
        tags_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sermons_updated
        ON sermons(updated_at DESC);
    `);

    await db.runAsync(
      `INSERT OR IGNORE INTO local_profile (id, name, bio, location, avatar_uri, created_at, updated_at)
       VALUES (1, ?, ?, ?, NULL, ?, ?)`,
      "Bạn đọc Trung Tín",
      "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.",
      "",
      nowIso,
      nowIso
    );

    await db.runAsync(
      `INSERT OR IGNORE INTO streak (id, current_streak, longest_streak, total_read_days, last_read_date, today_read_completed)
       VALUES (1, 0, 0, 0, NULL, 0)`
    );
  }

  // Schema v2: Chuẩn bị nền tảng đồng bộ đa thiết bị (updated_at, deleted_at tombstones, sync_meta)
  if (currentVersion < 2) {
    await addColumnIfMissing(db, "highlights", "updated_at", "TEXT");
    await addColumnIfMissing(db, "highlights", "deleted_at", "TEXT");
    await addColumnIfMissing(db, "verse_collections", "updated_at", "TEXT");
    await addColumnIfMissing(db, "verse_collections", "deleted_at", "TEXT");
    await addColumnIfMissing(db, "reading_history", "updated_at", "TEXT");
    await addColumnIfMissing(db, "reading_history", "deleted_at", "TEXT");
    await addColumnIfMissing(db, "notes", "deleted_at", "TEXT");
    await addColumnIfMissing(db, "sermons", "deleted_at", "TEXT");

    await db.execAsync(`
      UPDATE highlights SET updated_at = created_at WHERE updated_at IS NULL;
      UPDATE verse_collections SET updated_at = created_at WHERE updated_at IS NULL;
      UPDATE reading_history SET updated_at = timestamp WHERE updated_at IS NULL;

      CREATE TABLE IF NOT EXISTS sync_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    await db.runAsync(
      `INSERT OR IGNORE INTO sync_meta (key, value) VALUES ('device_id', ?)`,
      generateLocalId("dev")
    );
    await db.runAsync(
      `INSERT OR REPLACE INTO sync_meta (key, value) VALUES ('schema_version', ?)`,
      String(USER_DB_SCHEMA_VERSION)
    );
  }

  await db.execAsync(`PRAGMA user_version = ${USER_DB_SCHEMA_VERSION};`);
}

export async function getSyncMetaValue(
  db: SqlAdapter,
  key: string
): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_meta WHERE key = ?",
    key
  );
  return row?.value ?? null;
}
