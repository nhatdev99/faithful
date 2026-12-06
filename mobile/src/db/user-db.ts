import * as SQLite from "expo-sqlite";
import { runUserDbMigrations } from "./migrations";
import { SqlAdapter } from "./types";

const USER_DB_NAME = "user_data.db";

let userDbInstance: SqlAdapter | null = null;
let userDbInitPromise: Promise<SqlAdapter> | null = null;

/**
 * Cho phép inject adapter khi chạy unit test.
 */
export function setUserDbForTesting(adapter: SqlAdapter | null): void {
  userDbInstance = adapter;
  userDbInitPromise = null;
}

export async function getUserDb(): Promise<SqlAdapter> {
  if (userDbInstance) return userDbInstance;
  if (userDbInitPromise) return userDbInitPromise;

  userDbInitPromise = (async () => {
    const db = await SQLite.openDatabaseAsync(USER_DB_NAME);
    const adapter = db as unknown as SqlAdapter;

    await adapter.execAsync("PRAGMA journal_mode = WAL;");
    await adapter.execAsync("PRAGMA foreign_keys = ON;");
    await runUserDbMigrations(adapter);

    userDbInstance = adapter;
    return adapter;
  })();

  try {
    return await userDbInitPromise;
  } catch (error) {
    userDbInitPromise = null;
    throw error;
  }
}
