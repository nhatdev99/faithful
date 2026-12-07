import { getLocalDateKeyOffset } from "../utils/date-format";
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

interface MemCheckin {
  id: string;
  checkin_date: string;
  mood: string;
  gratitude_text: string;
  verse_book_id: string | null;
  verse_chapter: number | null;
  verse_number: number | null;
  verse_text: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface MemHistory {
  id: string;
  book_id: string;
  book_name: string;
  chapter: number;
  read_date: string;
  timestamp: string;
  updated_at: string;
  deleted_at: string | null;
}

interface MemGraceDay {
  id: string;
  grace_date: string;
  reason: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface MemSermon {
  id: string;
  title: string;
  description: string;
  content: string;
  content_format: string;
  cover_image_uri: string | null;
  cover_preset: string | null;
  speaker: string;
  sermon_date: string | null;
  status: string;
  is_pinned: number;
  verse_references_json: string;
  tags_json: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const now = new Date();
const nowIso = now.toISOString();
const todayKey = getLocalDateKeyOffset(0, now);
const thirtyDaysAgoKey = getLocalDateKeyOffset(-30, now);
const thirtyDaysAgoIso = new Date(
  now.getFullYear(),
  now.getMonth(),
  now.getDate() - 30,
  8,
  30
).toISOString();

const highlights: MemHighlight[] = [
  {
    id: "hl_demo_1",
    book_id: "thi",
    chapter: 119,
    verse: 22,
    selection_text:
      "Xin cất khỏi tôi sự sỉ nhục và sự khinh dễ; vì tôi gìn giữ các chứng cớ của Chúa.",
    color: "gold",
    created_at: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
];

// Dữ liệu lịch sử mẫu nhiều ngày + trọn sách Phi-líp (4 chương) để kiểm chứng Heatmap & Bản đồ 66 sách
const readingHistory: MemHistory[] = [
  {
    id: "h_1",
    book_id: "phi",
    book_name: "Phi-líp",
    chapter: 1,
    read_date: getLocalDateKeyOffset(-4, now),
    timestamp: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
  {
    id: "h_2",
    book_id: "phi",
    book_name: "Phi-líp",
    chapter: 2,
    read_date: getLocalDateKeyOffset(-3, now),
    timestamp: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
  {
    id: "h_3",
    book_id: "phi",
    book_name: "Phi-líp",
    chapter: 3,
    read_date: getLocalDateKeyOffset(-2, now),
    timestamp: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
  {
    id: "h_4",
    book_id: "phi",
    book_name: "Phi-líp",
    chapter: 4,
    read_date: getLocalDateKeyOffset(-1, now),
    timestamp: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
  {
    id: "h_5",
    book_id: "sa",
    book_name: "Sáng Thế Ký",
    chapter: 1,
    read_date: todayKey,
    timestamp: nowIso,
    updated_at: nowIso,
    deleted_at: null,
  },
  {
    id: "h_6",
    book_id: "thi",
    book_name: "Thi Thiên",
    chapter: 23,
    read_date: thirtyDaysAgoKey,
    timestamp: thirtyDaysAgoIso,
    updated_at: thirtyDaysAgoIso,
    deleted_at: null,
  },
];

const checkins: MemCheckin[] = [
  {
    id: "chk_mem_30",
    checkin_date: thirtyDaysAgoKey,
    mood: "anxious",
    gratitude_text:
      "Cảm tạ Chúa đã giữ lòng con bình an giữa tuần làm việc đầy áp lực.",
    verse_book_id: "es",
    verse_chapter: 41,
    verse_number: 10,
    verse_text:
      "Đừng sợ, vì ta ở với ngươi; chớ kinh khiếp, vì ta là Đức Chúa Trời ngươi!",
    created_at: thirtyDaysAgoIso,
    updated_at: thirtyDaysAgoIso,
    deleted_at: null,
  },
];

const graceDays: MemGraceDay[] = [];
const sermons: MemSermon[] = [];

const profile = {
  name: "Bạn đọc Trung Tín",
  bio: "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.",
  location: "TP. Hồ Chí Minh",
  avatar_uri: null as string | null,
  created_at: nowIso,
  updated_at: nowIso,
};

const streak = {
  current_streak: 5,
  longest_streak: 7,
  total_read_days: 12,
  last_read_date: todayKey,
  today_read_completed: 1,
};

const webUserAdapter: SqlAdapter = {
  async execAsync() {},
  async runAsync(source: string, ...params: SqlBindValue[]) {
    if (source.includes("INSERT INTO highlights")) {
      const [
        id,
        book_id,
        chapter,
        verse,
        selection_text,
        color,
        created_at,
        updated_at,
      ] = params;
      const idx = highlights.findIndex(
        (h) =>
          h.book_id === book_id &&
          h.chapter === Number(chapter) &&
          h.verse === Number(verse)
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
        if (
          h.book_id === book_id &&
          h.chapter === Number(chapter) &&
          h.verse === Number(verse)
        ) {
          h.deleted_at = nowIso;
        }
      }
    } else if (source.includes("INSERT INTO sermons")) {
      const [
        id,
        title,
        description,
        content,
        content_format,
        cover_image_uri,
        cover_preset,
        speaker,
        sermon_date,
        status,
        is_pinned,
        verse_references_json,
        tags_json,
        created_at,
        updated_at,
      ] = params;
      const row: MemSermon = {
        id: String(id),
        title: String(title ?? ""),
        description: String(description ?? ""),
        content: String(content ?? ""),
        content_format: String(content_format ?? "html"),
        cover_image_uri: cover_image_uri ? String(cover_image_uri) : null,
        cover_preset: cover_preset ? String(cover_preset) : null,
        speaker: String(speaker ?? ""),
        sermon_date: sermon_date ? String(sermon_date) : null,
        status: String(status ?? "published"),
        is_pinned: Number(is_pinned ?? 0),
        verse_references_json: String(verse_references_json ?? "[]"),
        tags_json: String(tags_json ?? "[]"),
        created_at: String(created_at),
        updated_at: String(updated_at),
        deleted_at: null,
      };
      const idx = sermons.findIndex((s) => s.id === row.id);
      if (idx >= 0) sermons[idx] = row;
      else sermons.unshift(row);
    } else if (source.includes("UPDATE sermons SET deleted_at")) {
      const [deleted_at, updated_at, id] = params;
      const found = sermons.find((s) => s.id === String(id));
      if (found) {
        found.deleted_at = String(deleted_at);
        found.updated_at = String(updated_at);
      }
    } else if (source.includes("UPDATE sermons SET is_pinned")) {
      const [is_pinned, updated_at, id] = params;
      const found = sermons.find((s) => s.id === String(id) && !s.deleted_at);
      if (found) {
        found.is_pinned = Number(is_pinned ?? 0);
        found.updated_at = String(updated_at);
      }
    } else if (source.includes("UPDATE sermons")) {
      const [
        title,
        description,
        content,
        content_format,
        cover_image_uri,
        cover_preset,
        speaker,
        sermon_date,
        status,
        is_pinned,
        verse_references_json,
        tags_json,
        updated_at,
        id,
      ] = params;
      const found = sermons.find((s) => s.id === String(id) && !s.deleted_at);
      if (found) {
        found.title = String(title ?? "");
        found.description = String(description ?? "");
        found.content = String(content ?? "");
        found.content_format = String(content_format ?? "html");
        found.cover_image_uri = cover_image_uri ? String(cover_image_uri) : null;
        found.cover_preset = cover_preset ? String(cover_preset) : null;
        found.speaker = String(speaker ?? "");
        found.sermon_date = sermon_date ? String(sermon_date) : null;
        found.status = String(status ?? "published");
        found.is_pinned = Number(is_pinned ?? 0);
        found.verse_references_json = String(verse_references_json ?? "[]");
        found.tags_json = String(tags_json ?? "[]");
        found.updated_at = String(updated_at);
      }
    } else if (source.includes("INSERT INTO devotion_checkins")) {
      const [
        id,
        checkin_date,
        mood,
        gratitude_text,
        verse_book_id,
        verse_chapter,
        verse_number,
        verse_text,
        created_at,
        updated_at,
      ] = params;
      const idx = checkins.findIndex((c) => c.checkin_date === String(checkin_date));
      const row: MemCheckin = {
        id: String(id),
        checkin_date: String(checkin_date),
        mood: String(mood),
        gratitude_text: String(gratitude_text ?? ""),
        verse_book_id: verse_book_id ? String(verse_book_id) : null,
        verse_chapter: verse_chapter ? Number(verse_chapter) : null,
        verse_number: verse_number ? Number(verse_number) : null,
        verse_text: verse_text ? String(verse_text) : null,
        created_at: String(created_at),
        updated_at: String(updated_at),
        deleted_at: null,
      };
      if (idx >= 0) checkins[idx] = row;
      else checkins.push(row);
    } else if (source.includes("UPDATE devotion_checkins")) {
      const [
        mood,
        gratitude_text,
        verse_book_id,
        verse_chapter,
        verse_number,
        verse_text,
        updated_at,
        id,
      ] = params;
      const found = checkins.find((c) => c.id === String(id));
      if (found) {
        found.mood = String(mood);
        found.gratitude_text = String(gratitude_text ?? "");
        found.verse_book_id = verse_book_id ? String(verse_book_id) : null;
        found.verse_chapter = verse_chapter ? Number(verse_chapter) : null;
        found.verse_number = verse_number ? Number(verse_number) : null;
        found.verse_text = verse_text ? String(verse_text) : null;
        found.updated_at = String(updated_at);
        found.deleted_at = null;
      }
    } else if (source.includes("INSERT OR IGNORE INTO grace_days")) {
      const [id, grace_date, created_at, updated_at] = params;
      if (!graceDays.some((g) => g.grace_date === String(grace_date))) {
        graceDays.push({
          id: String(id),
          grace_date: String(grace_date),
          reason: "auto_shield",
          created_at: String(created_at),
          updated_at: String(updated_at),
          deleted_at: null,
        });
      }
    }
    return { changes: 1, lastInsertRowId: 1 };
  },
  async getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null> {
    if (source.includes("FROM local_profile")) return profile as unknown as T;
    if (source.includes("FROM streak")) return streak as unknown as T;
    if (source.includes("FROM sermons")) {
      if (source.includes("COUNT(*)")) {
        return {
          total: sermons.filter((s) => !s.deleted_at).length,
        } as unknown as T;
      }
      const targetId = String(params[0] ?? "");
      const found = sermons.find((s) => !s.deleted_at && s.id === targetId);
      return (found ?? null) as unknown as T | null;
    }
    if (source.includes("FROM devotion_checkins")) {
      const targetDate = String(params[0] ?? "");
      const found = checkins.find(
        (c) => !c.deleted_at && c.checkin_date === targetDate
      );
      return (found ?? null) as unknown as T | null;
    }
    if (source.includes("FROM grace_days")) {
      const targetDate = String(params[0] ?? "");
      const found = graceDays.find(
        (g) => !g.deleted_at && g.grace_date === targetDate
      );
      return (found ?? null) as unknown as T | null;
    }
    if (source.includes("COUNT(*) AS total FROM highlights")) {
      return {
        total: highlights.filter((h) => !h.deleted_at).length,
      } as unknown as T;
    }
    if (source.includes("SELECT DISTINCT book_id, chapter")) {
      const uniq = new Set(readingHistory.map((h) => `${h.book_id}:${h.chapter}`));
      return { total: uniq.size } as unknown as T;
    }
    if (source.includes("COUNT(DISTINCT chapter) AS total")) {
      const bId = String(params[0] ?? "");
      const uniq = new Set(
        readingHistory.filter((h) => h.book_id === bId).map((h) => h.chapter)
      );
      return { total: uniq.size } as unknown as T;
    }
    if (source.includes("COUNT(*) AS total")) {
      return { total: 4 } as unknown as T;
    }
    return null;
  },
  async getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]> {
    if (source.includes("FROM sermons")) {
      const active = sermons
        .filter((s) => !s.deleted_at)
        .sort((a, b) => {
          if (b.is_pinned !== a.is_pinned) return b.is_pinned - a.is_pinned;
          return b.updated_at.localeCompare(a.updated_at);
        });
      return active as unknown as T[];
    }
    if (source.includes("FROM highlights")) {
      const active = highlights.filter((h) => !h.deleted_at);
      if (
        source.includes("WHERE deleted_at IS NULL AND book_id = ? AND chapter = ?")
      ) {
        return active.filter(
          (h) => h.book_id === params[0] && h.chapter === Number(params[1])
        ) as unknown as T[];
      }
      return active as unknown as T[];
    }
    if (source.includes("FROM devotion_checkins")) {
      return checkins.filter((c) => !c.deleted_at) as unknown as T[];
    }
    if (source.includes("FROM grace_days")) {
      return graceDays.filter((g) => !g.deleted_at) as unknown as T[];
    }
    if (source.includes("FROM reading_history")) {
      if (source.includes("GROUP BY read_date")) {
        const startKey = String(params[0] ?? "");
        const counts = new Map<string, number>();
        for (const h of readingHistory) {
          if (h.read_date >= startKey) {
            counts.set(h.read_date, (counts.get(h.read_date) ?? 0) + 1);
          }
        }
        return Array.from(counts.entries()).map(([read_date, count]) => ({
          read_date,
          count,
        })) as unknown as T[];
      }
      if (source.includes("SELECT DISTINCT read_date")) {
        const uniq = Array.from(new Set(readingHistory.map((h) => h.read_date))).sort();
        return uniq.map((read_date) => ({ read_date })) as unknown as T[];
      }
      return readingHistory as unknown as T[];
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
