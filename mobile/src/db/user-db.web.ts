import { SqlAdapter, SqlBindValue } from "./types";

/**
 * Web preview adapter trong bộ nhớ cho user_data.db (CHỈ dùng khi chạy `expo start --web` kiểm tra UI;
 * Metro tự động dùng user-db.ts SQLite gốc trên iOS và Android).
 */
interface MemHighlight {
  id: string;
  book_id: string;
  chapter: number;
  verse: number;
  selection_text: string;
  color: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const nowIso = new Date().toISOString();
const todayKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

const highlights: MemHighlight[] = [
  {
    id: "hl_demo_1",
    book_id: "thi",
    chapter: 119,
    verse: 22,
    selection_text: "Xin cất khỏi tôi sự sỉ nhục và sự khinh dễ; vì tôi gìn giữ các chứng cớ của Chúa.",
    color: "gold",
    created_at: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
];

const profile = {
  name: "Bạn đọc Trung Tín",
  bio: "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.",
  location: "TP. Hồ Chí Minh",
  avatar_uri: null as string | null,
  created_at: nowIso,
  updated_at: nowIso,
};

const streak = {
  current_streak: 3,
  longest_streak: 7,
  total_read_days: 12,
  last_read_date: todayKey,
  today_read_completed: 1,
};

const webUserAdapter: SqlAdapter = {
  async execAsync() {},
  async runAsync(source: string, ...params: SqlBindValue[]) {
    if (source.includes("INSERT INTO highlights")) {
      const [id, book_id, chapter, verse, selection_text, color, created_at, updated_at] = params;
      const idx = highlights.findIndex(
        (h) => h.book_id === book_id && h.chapter === Number(chapter) && h.verse === Number(verse)
      );
      const row: MemHighlight = {
        id: String(id),
        book_id: String(book_id),
        chapter: Number(chapter),
        verse: Number(verse),
        selection_text: String(selection_text),
        color: String(color),
        created_at: String(created_at),
        updated_at: String(updated_at),
        deleted_at: null,
      };
      if (idx >= 0) highlights[idx] = row;
      else highlights.push(row);
    } else if (source.includes("UPDATE highlights") && source.includes("deleted_at")) {
      const [, , book_id, chapter, verse] = params;
      for (const h of highlights) {
        if (h.book_id === book_id && h.chapter === Number(chapter) && h.verse === Number(verse)) {
          h.deleted_at = nowIso;
        }
      }
    }
    return { changes: 1, lastInsertRowId: 1 };
  },
  async getFirstAsync<T>(source: string): Promise<T | null> {
    if (source.includes("FROM local_profile")) return profile as unknown as T;
    if (source.includes("FROM streak")) return streak as unknown as T;
    if (source.includes("COUNT(*) AS total FROM highlights")) {
      return { total: highlights.filter((h) => !h.deleted_at).length } as unknown as T;
    }
    if (source.includes("COUNT(*) AS total")) {
      return { total: 4 } as unknown as T;
    }
    return null;
  },
  async getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]> {
    if (source.includes("FROM highlights")) {
      const active = highlights.filter((h) => !h.deleted_at);
      if (source.includes("WHERE deleted_at IS NULL AND book_id = ? AND chapter = ?")) {
        return active.filter(
          (h) => h.book_id === params[0] && h.chapter === Number(params[1])
        ) as unknown as T[];
      }
      return active as unknown as T[];
    }
    if (source.includes("FROM reading_history")) {
      return [{ read_date: todayKey, count: 2 }] as unknown as T[];
    }
    return [];
  },
  async withTransactionAsync(task: () => Promise<void>) {
    await task();
  },
};

export function setUserDbForTesting(_adapter: SqlAdapter | null): void {}

export async function getUserDb(): Promise<SqlAdapter> {
  return webUserAdapter;
}
