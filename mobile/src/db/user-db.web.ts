import initSqlJs, { type Database, type SqlValue } from "sql.js";
import { resolveWebAssetUrl } from "../utils/web-base-url";
import { runUserDbMigrations } from "./migrations";
import { SqlAdapter, SqlBindValue } from "./types";

/**
 * SQLite thực thụ trên trình duyệt (sql.js WebAssembly + tự động lưu bền vào IndexedDB)
 * cho user_data.db trên Expo Web.
 *
 * - Không cần header COOP/COEP (chạy mượt trên cả Safari iOS, Zalo & Messenger in-app browser).
 * - Chạy nguyên vẹn runUserDbMigrations (Schema v1 -> v4) và 100% câu truy vấn SQL như iOS.
 * - Metro tự động dùng user-db.ts (expo-sqlite native) trên iOS/Android.
 */

const IDB_NAME = "trung_tin_sqlite_v1";
const IDB_STORE = "db_files";
const IDB_KEY = "user_data.sqlite";

let adapterPromise: Promise<SqlAdapter> | null = null;
let testOverride: SqlAdapter | null = null;
let activeDb: Database | null = null;
let persistChain: Promise<void> = Promise.resolve();
let persistTimer: ReturnType<typeof setTimeout> | null = null;
let lifecycleBound = false;

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readSqliteBytesFromIdb(): Promise<Uint8Array | null> {
  const idb = await openIdb();
  if (!idb) return null;

  return new Promise((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE, "readonly");
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const result = req.result;
        if (result instanceof Uint8Array) {
          resolve(result);
        } else if (result instanceof ArrayBuffer) {
          resolve(new Uint8Array(result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeSqliteBytesToIdb(bytes: Uint8Array): Promise<void> {
  const idb = await openIdb();
  if (!idb) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE, "readwrite");
      const store = tx.objectStore(IDB_STORE);
      store.put(bytes, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

function flushPersistNow(): Promise<void> {
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  if (!activeDb) return persistChain;

  let snapshot: Uint8Array;
  try {
    snapshot = activeDb.export();
  } catch {
    return persistChain;
  }

  persistChain = persistChain
    .then(() => writeSqliteBytesToIdb(snapshot))
    .catch(() => {
      // Giữ ứng dụng hoạt động bình thường ngay cả khi trình duyệt chặn IndexedDB (chế độ ẩn danh nghiêm ngặt)
    });
  return persistChain;
}

function schedulePersist(): void {
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
  }
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void flushPersistNow();
  }, 60);
}

function bindLifecycleFlush(): void {
  if (lifecycleBound || typeof window === "undefined") return;
  lifecycleBound = true;

  const handleFlush = () => {
    void flushPersistNow();
  };

  window.addEventListener("pagehide", handleFlush);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        handleFlush();
      }
    });
  }

  // Đề nghị trình duyệt ưu tiên giữ bộ nhớ cục bộ bền vững hơn
  try {
    void navigator.storage?.persist?.();
  } catch {
    // Bỏ qua nếu trình duyệt không hỗ trợ
  }
}

function toSqlBindings(params: SqlBindValue[]): SqlValue[] {
  return params.map((value) => {
    if (value === undefined || value === null) return null;
    if (typeof value === "boolean") return value ? 1 : 0;
    return value;
  });
}

function createSqlJsAdapter(db: Database): SqlAdapter {
  let transactionDepth = 0;

  return {
    async execAsync(source: string): Promise<void> {
      db.exec(source);
      if (transactionDepth === 0) {
        schedulePersist();
      }
    },

    async runAsync(
      source: string,
      ...params: SqlBindValue[]
    ): Promise<{ changes: number; lastInsertRowId: number }> {
      const stmt = db.prepare(source);
      try {
        if (params.length > 0) {
          stmt.bind(toSqlBindings(params));
        }
        stmt.step();
      } finally {
        stmt.free();
      }

      const changes = db.getRowsModified();
      let lastInsertRowId = 0;
      try {
        const res = db.exec("SELECT last_insert_rowid()");
        const val = res[0]?.values?.[0]?.[0];
        lastInsertRowId = typeof val === "number" ? val : 0;
      } catch {
        lastInsertRowId = 0;
      }

      if (transactionDepth === 0) {
        schedulePersist();
      }

      return { changes, lastInsertRowId };
    },

    async getFirstAsync<T>(
      source: string,
      ...params: SqlBindValue[]
    ): Promise<T | null> {
      const stmt = db.prepare(source);
      try {
        if (params.length > 0) {
          stmt.bind(toSqlBindings(params));
        }
        if (!stmt.step()) {
          return null;
        }
        return stmt.getAsObject() as unknown as T;
      } finally {
        stmt.free();
      }
    },

    async getAllAsync<T>(
      source: string,
      ...params: SqlBindValue[]
    ): Promise<T[]> {
      const stmt = db.prepare(source);
      const rows: T[] = [];
      try {
        if (params.length > 0) {
          stmt.bind(toSqlBindings(params));
        }
        while (stmt.step()) {
          rows.push(stmt.getAsObject() as unknown as T);
        }
        return rows;
      } finally {
        stmt.free();
      }
    },

    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      const isOuter = transactionDepth === 0;
      transactionDepth += 1;
      if (isOuter) {
        db.exec("BEGIN TRANSACTION;");
      }
      try {
        await task();
        if (isOuter) {
          db.exec("COMMIT;");
        }
      } catch (err) {
        if (isOuter) {
          try {
            db.exec("ROLLBACK;");
          } catch {
            // Bỏ qua nếu SQLite đã tự rollback
          }
        }
        throw err;
      } finally {
        transactionDepth -= 1;
      }

      if (isOuter) {
        await flushPersistNow();
      }
    },
  };
}

export function setUserDbForTesting(adapter: SqlAdapter | null): void {
  testOverride = adapter;
  if (!adapter) {
    adapterPromise = null;
  }
}

export async function flushUserDbWebNow(): Promise<void> {
  await flushPersistNow();
}

export async function getUserDb(): Promise<SqlAdapter> {
  if (testOverride) return testOverride;
  if (adapterPromise) return adapterPromise;

  adapterPromise = (async () => {
    const wasmUrl = resolveWebAssetUrl("/wasm/sql-wasm.wasm");
    const [SQL, savedBytes] = await Promise.all([
      initSqlJs({
        locateFile: () => wasmUrl,
      }),
      readSqliteBytesFromIdb(),
    ]);

    let db: Database;
    if (savedBytes && savedBytes.byteLength > 0) {
      try {
        db = new SQL.Database(savedBytes);
      } catch {
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    activeDb = db;
    bindLifecycleFlush();

    const adapter = createSqlJsAdapter(db);
    await runUserDbMigrations(adapter);
    await flushPersistNow();

    return adapter;
  })().catch((err) => {
    adapterPromise = null;
    throw err;
  });

  return adapterPromise;
}
