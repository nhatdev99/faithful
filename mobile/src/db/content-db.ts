import * as SQLite from "expo-sqlite";
import { SqlAdapter } from "./types";

const CONTENT_DB_NAME = "bible_content.db";
const EXPECTED_CONTENT_VERSION = "1.0.0";

let contentDbInstance: SqlAdapter | null = null;
let contentDbInitPromise: Promise<SqlAdapter> | null = null;

/**
 * Cho phép inject adapter khi chạy unit test.
 */
export function setContentDbForTesting(adapter: SqlAdapter | null): void {
  contentDbInstance = adapter;
  contentDbInitPromise = null;
}

export async function getContentDb(): Promise<SqlAdapter> {
  if (contentDbInstance) return contentDbInstance;
  if (contentDbInitPromise) return contentDbInitPromise;

  contentDbInitPromise = (async () => {
    // Asset pre-built bằng `npm run build:db` (static string literal cho Metro bundler)
     
    const assetId = require("../../assets/db/bible_content.db") as number;

    await SQLite.importDatabaseFromAssetAsync(CONTENT_DB_NAME, {
      assetId,
      forceOverwrite: false,
    });

    let db = await SQLite.openDatabaseAsync(CONTENT_DB_NAME);

    // Kiểm tra content_version: nếu nâng cấp bản Kinh Thánh mới, tự động ghi đè bible_content.db
    // (không bao giờ ảnh hưởng user_data.db vì 2 file tách biệt hoàn toàn)
    let needsRefresh = false;
    try {
      const meta = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM metadata WHERE key = 'content_version'"
      );
      if (meta?.value !== EXPECTED_CONTENT_VERSION) {
        needsRefresh = true;
      }
    } catch {
      needsRefresh = true;
    }

    if (needsRefresh) {
      await db.closeAsync();
      await SQLite.importDatabaseFromAssetAsync(CONTENT_DB_NAME, {
        assetId,
        forceOverwrite: true,
      });
      db = await SQLite.openDatabaseAsync(CONTENT_DB_NAME);
    }

    contentDbInstance = db as unknown as SqlAdapter;
    return contentDbInstance;
  })();

  try {
    return await contentDbInitPromise;
  } catch (error) {
    contentDbInitPromise = null;
    throw error;
  }
}
