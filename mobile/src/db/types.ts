/**
 * Giao diện tối giản tương thích 100% với expo-sqlite SQLiteDatabase,
 * đồng thời cho phép test trực tiếp các câu lệnh SQL bằng node:sqlite trong Vitest.
 */
export type SqlBindValue = string | number | null | Uint8Array | boolean;

export interface SqlAdapter {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, ...params: SqlBindValue[]): Promise<{ changes: number; lastInsertRowId: number }>;
  getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
