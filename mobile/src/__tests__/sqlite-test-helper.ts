/// <reference types="node" />
import { DatabaseSync } from "node:sqlite";
import { SqlAdapter, SqlBindValue } from "../db/types";

function normalizeBind(value: SqlBindValue): string | number | null | Uint8Array {
  if (typeof value === "boolean") return value ? 1 : 0;
  return value;
}

/**
 * Adapter test nhẹ bọc Node 22 built-in `node:sqlite` cho Vitest.
 */
export function createNodeSqliteAdapter(filename = ":memory:"): {
  adapter: SqlAdapter;
  close: () => void;
} {
  const db = new DatabaseSync(filename);

  const adapter: SqlAdapter = {
    async execAsync(source: string): Promise<void> {
      db.exec(source);
    },
    async runAsync(source: string, ...params: SqlBindValue[]) {
      const stmt = db.prepare(source);
      const res = stmt.run(...params.map(normalizeBind));
      return {
        changes: Number(res.changes),
        lastInsertRowId: Number(res.lastInsertRowid),
      };
    },
    async getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null> {
      const stmt = db.prepare(source);
      const row = stmt.get(...params.map(normalizeBind));
      return (row as T | undefined) ?? null;
    },
    async getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]> {
      const stmt = db.prepare(source);
      const rows = stmt.all(...params.map(normalizeBind));
      return rows as T[];
    },
    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      db.exec("BEGIN TRANSACTION");
      try {
        await task();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };

  return {
    adapter,
    close: () => db.close(),
  };
}
