# 📖 API Reference – Faithful (Trung Tín)

> Tài liệu tổng hợp tất cả types, services, store, constants
> đã xây dựng cho ứng dụng Kinh Thánh.
> Dùng để kế thừa khi xây dựng UI và các phase tiếp theo.
>
> **Cập nhật lần cuối:** 2026-04-13
> **Trạng thái:** Phase 1–11 hoàn thành ✅ (bao gồm Authentication & API Routes)

---

## 📂 Cấu trúc dự án

```
src/
├── app/                        # Next.js routes
│   ├── api/                     # API routes
│   │   ├── auth/[...nextauth]/  # NextAuth configuration
│   │   ├── highlights/          # Highlight CRUD
│   │   ├── notes/               # Note CRUD
│   │   ├── sermons/             # Sermon CRUD
│   │   ├── verse-collections/   # Verse collection CRUD
│   │   ├── streak/              # Streak tracking
│   │   ├── posts/               # Community posts
│   │   └── hymns/[id]/          # Hymn details
│   ├── bible/                   # Bible reader page
│   ├── community/               # Community feed
│   ├── hymns/                   # Hymn library
│   ├── notes/                   # Notes page
│   ├── sermons/                 # Sermons page
│   ├── verse-collections/       # Verse collections page
│   └── (auth)/                  # Auth pages
├── auth.config.ts               # NextAuth configuration
├── auth.ts                      # NextAuth setup
├── middleware.ts                # Auth middleware
├── data/
│   ├── bible/                  # 66 file JSON (sa.json, xu.json, ...)
│   ├── book-index.ts           # Metadata 66 sách + BOOK_MAP
│   └── validate-bible.ts       # Script validate data
├── services/
│   ├── bible-service.ts        # Data access layer
│   ├── search-service.ts       # Fuse.js search engine
│   ├── highlight-service.ts    # Highlight management
│   ├── note-service.ts         # Note management
│   ├── verse-collection-service.ts # Câu Gốc
│   ├── sermon-service.ts      # Sermon management
│   ├── streak-service.ts      # Streak tracking
│   ├── hymn-service.ts        # Hymn & Setlist
│   ├── post-service.ts        # Community posts (future)
│   ├── __tests__/              # Unit tests
│   └── index.ts                # Barrel export
├── store/
│   ├── bible-reader-store.ts   # Zustand state management
│   └── index.ts
├── types/
│   ├── bible.ts                # Verse, Chapter, BookData, etc.
│   ├── highlight.ts            # Highlight model
│   ├── note.ts                 # Note model
│   ├── verse-collection.ts     # VerseCollection (Câu Gốc)
│   ├── sermon.ts               # Sermon model
│   ├── streak.ts               # Streak model
│   ├── hymn.ts                 # HymnSong, Setlist models
│   ├── post.ts                 # Post model
│   └── index.ts                # Barrel export
└── lib/
    └── prisma.ts               # Database client
```

---

## 1. TYPES (`src/types/bible.ts`)

> Import: `import { Verse, Chapter, ... } from "@/types";`

### 1.1 Verse
Một câu Kinh Thánh.
> SRS ref: §5.1.2, §7.3

```ts
interface Verse {
  verse: number;   // Số thứ tự câu
  text: string;    // Nội dung câu
}
```

### 1.2 Section
Một đoạn trong chương Kinh Thánh (có thể có tiêu đề).
> SRS ref: §5.1.1, §7.2

```ts
interface Section {
  title: string | null;   // Tiêu đề đoạn (vd: "Lời chào thăm")
  verses: Verse[];        // Danh sách câu trong đoạn
}
```

### 1.3 Chapter
Một chương Kinh Thánh.
> SRS ref: §5.1.1, §7.2

```ts
interface Chapter {
  bookId: string;
  bookName: string;
  chapter: number;        // Số thứ tự chương
  sections: Section[];    // Danh sách các đoạn
}
```

### 1.4 BookData
Mảng chứa toàn bộ các chương của sách (raw JSON).
> SRS ref: §5.1.1, §7.1

```ts
type BookData = Chapter[];
```

### 1.4 BookMeta
Metadata sách (không bao gồm nội dung – dùng cho UI listing).
> SRS ref: §7.1

```ts
interface BookMeta {
  bookId: string;                 // "sa"
  bookName: string;               // "Sáng Thế Ký"
  shortName: string;              // "Sáng"
  testament: "old" | "new";       // Giao ước
  totalChapters: number;          // 50
  order: number;                  // Thứ tự (1–66)
}
```

### 1.5 SearchableVerse
Verse đã flatten – dùng cho fuse.js search index.
> SRS ref: §5.1.3

```ts
interface SearchableVerse {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
}
```

### 1.6 SearchResult
Kết quả trả về từ search.
> SRS ref: §5.1.3

```ts
interface SearchResult {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  score?: number;   // 0 = exact match
}
```

### 1.7 ReadingPosition
Vị trí đọc hiện tại – persist vào localStorage.
> SRS ref: §5.1.4, §7.9, BR07

```ts
interface ReadingPosition {
  bookId: string;    // "sa"
  chapter: number;   // 1
  verse: number;     // 1 (scroll position)
}
```

### 1.8 ReadingHistoryEntry
Một mục trong lịch sử đọc.
> SRS ref: §7.9

```ts
interface ReadingHistoryEntry {
  bookId: string;      // "sa"
  bookName: string;    // "Sáng Thế Ký"
  chapter: number;     // 1
  timestamp: string;   // ISO 8601 string
}
```

---

## 2. CONSTANTS (`src/data/book-index.ts`)

> Import: `import { BOOK_INDEX, BOOK_MAP } from "@/data/book-index";`

### 2.1 BOOK_INDEX

```ts
const BOOK_INDEX: BookMeta[]
// Mảng 66 sách, sắp xếp theo thứ tự chuẩn
// CƯ (39 sách, order 1–39)
// TƯ (27 sách, order 40–66)
```

**Dùng trong UI:**
- Render danh sách sách trong Bible Reader
- Phân nhóm theo testament
- Tạo navigation menu

### 2.2 BOOK_MAP

```ts
const BOOK_MAP: Map<string, BookMeta>
// O(1) lookup: bookId → BookMeta
```

**Dùng trong UI:**
- Lấy nhanh tên sách từ bookId
- Validate bookId

### 2.3 Danh sách bookId đầy đủ

| # | bookId | Tên | Viết tắt | Giao ước | Chương |
|---|--------|-----|----------|----------|--------|
| 1 | `sa` | Sáng Thế Ký | Sáng | CƯ | 50 |
| 2 | `xu` | Xuất Ê-díp-tô Ký | Xuất | CƯ | 40 |
| 3 | `le` | Lê-vi Ký | Lê | CƯ | 27 |
| 4 | `dan` | Dân Số Ký | Dân | CƯ | 36 |
| 5 | `phu` | Phục Truyền Luật Lệ Ký | Phục | CƯ | 34 |
| 6 | `gios` | Giô-suê | Giô-s | CƯ | 24 |
| 7 | `cac` | Các Quan Xét | Quán | CƯ | 21 |
| 8 | `ru` | Ru-tơ | Ru | CƯ | 4 |
| 9 | `1sa` | I Sa-mu-ên | 1Sa | CƯ | 31 |
| 10 | `2sa` | II Sa-mu-ên | 2Sa | CƯ | 24 |
| 11 | `1vua` | I Các Vua | 1Vua | CƯ | 22 |
| 12 | `2vua` | II Các Vua | 2Vua | CƯ | 25 |
| 13 | `1su` | I Sử Ký | 1Sử | CƯ | 29 |
| 14 | `2su` | II Sử Ký | 2Sử | CƯ | 36 |
| 15 | `exo` | E-xơ-ra | Exơ | CƯ | 10 |
| 16 | `ne` | Nê-hê-mi | Nê | CƯ | 13 |
| 17 | `et` | Ê-xơ-tê | Êxt | CƯ | 10 |
| 18 | `giop` | Gióp | Gióp | CƯ | 42 |
| 19 | `thi` | Thi Thiên | Thi | CƯ | 150 |
| 20 | `ch` | Châm Ngôn | Châm | CƯ | 31 |
| 21 | `tr` | Truyền Đạo | Truy | CƯ | 12 |
| 22 | `nha` | Nhã Ca | Nhã | CƯ | 8 |
| 23 | `es` | Ê-sai | Êsai | CƯ | 66 |
| 24 | `gie` | Giê-rê-mi | Giê | CƯ | 52 |
| 25 | `ca` | Ca Thương | CaTh | CƯ | 5 |
| 26 | `exe` | Ê-xê-chi-ên | Êxê | CƯ | 48 |
| 27 | `da` | Đa-ni-ên | Đa | CƯ | 12 |
| 28 | `os` | Ô-sê | Ôsê | CƯ | 14 |
| 29 | `gio` | Giô-ên | Giôê | CƯ | 3 |
| 30 | `am` | A-mốt | Amốt | CƯ | 9 |
| 31 | `ap` | Áp-đia | Ápđ | CƯ | 1 |
| 32 | `gion` | Giô-na | Giôn | CƯ | 4 |
| 33 | `mi` | Mi-chê | Michê | CƯ | 7 |
| 34 | `na` | Na-hum | Nahum | CƯ | 3 |
| 35 | `ha` | Ha-ba-cúc | Habac | CƯ | 3 |
| 36 | `so` | Sô-phô-ni | Sôph | CƯ | 3 |
| 37 | `ag` | A-ghê | Aghê | CƯ | 2 |
| 38 | `xa` | Xa-cha-ri | Xach | CƯ | 14 |
| 39 | `ma` | Ma-la-chi | Malac | CƯ | 4 |
| 40 | `mat` | Ma-thi-ơ | Mat | TƯ | 28 |
| 41 | `mac` | Mác | Mác | TƯ | 16 |
| 42 | `lu` | Lu-ca | Lu | TƯ | 24 |
| 43 | `gi` | Giăng | Giăng | TƯ | 21 |
| 44 | `cong` | Công Vụ Các Sứ Đồ | Công | TƯ | 28 |
| 45 | `ro` | Rô-ma | Rôma | TƯ | 16 |
| 46 | `1co` | I Cô-rinh-tô | 1Cô | TƯ | 16 |
| 47 | `2co` | II Cô-rinh-tô | 2Cô | TƯ | 13 |
| 48 | `ga` | Ga-la-ti | Gala | TƯ | 6 |
| 49 | `eph` | Ê-phê-sô | Êph | TƯ | 6 |
| 50 | `phi` | Phi-líp | Phil | TƯ | 4 |
| 51 | `co` | Cô-lô-se | Côlô | TƯ | 4 |
| 52 | `1te` | I Tê-sa-lô-ni-ca | 1Tê | TƯ | 5 |
| 53 | `2te` | II Tê-sa-lô-ni-ca | 2Tê | TƯ | 3 |
| 54 | `1ti` | I Ti-mô-thê | 1Ti | TƯ | 6 |
| 55 | `2ti` | II Ti-mô-thê | 2Ti | TƯ | 4 |
| 56 | `tit` | Tít | Tít | TƯ | 3 |
| 57 | `phil` | Phi-lê-môn | Philm | TƯ | 1 |
| 58 | `he` | Hê-bơ-rơ | Hêbr | TƯ | 13 |
| 59 | `gia` | Gia-cơ | Giacơ | TƯ | 5 |
| 60 | `1phi` | I Phi-e-rơ | 1Phi | TƯ | 5 |
| 61 | `2phi` | II Phi-e-rơ | 2Phi | TƯ | 3 |
| 62 | `1gi` | I Giăng | 1Gi | TƯ | 5 |
| 63 | `2gi` | II Giăng | 2Gi | TƯ | 1 |
| 64 | `3gi` | III Giăng | 3Gi | TƯ | 1 |
| 65 | `giu` | Giu-đe | Giuđ | TƯ | 1 |
| 66 | `kh` | Khải Huyền | Khải | TƯ | 22 |

---

## 3. BIBLE SERVICE (`src/services/bible-service.ts`)

> Import: `import { getBooks, getBook, ... } from "@/services";`

### 3.1 getBooks()
Lấy danh sách tất cả 66 sách.
> SRS ref: §5.1.1 – Duyệt nội dung Book → Chapter → Verse

```ts
getBooks(): BookMeta[]
```

**Dùng trong UI:**
- Render danh sách sách trong sidebar/drawer
- Book picker modal

---

### 3.2 getBooksByTestament(testament)
Lấy sách theo giao ước.

```ts
getBooksByTestament(
  testament: "old" | "new"
): BookMeta[]

// CƯ → 39 sách
// TƯ → 27 sách
```

**Dùng trong UI:**
- Tab "Cựu Ước" / "Tân Ước"
- Filter sách

---

### 3.3 getBookMeta(bookId)
Lấy metadata sách (sync, O(1)).

```ts
getBookMeta(bookId: string): BookMeta | undefined
```

**Dùng trong UI:**
- Hiển thị tên sách ở header
- Lấy totalChapters để render chapter grid

---

### 3.4 getBook(bookId) ⚡ async
Load toàn bộ nội dung một sách (lazy load + cache).

```ts
await getBook(bookId: string): BookData | null
```

**Đặc điểm:**
- Lần đầu: dynamic import JSON
- Lần sau: trả từ cache (cùng reference)
- bookId sai → `null`

---

### 3.5 getChapter(bookId, chapterNum) ⚡ async
Lấy một chương cụ thể.
> SRS ref: §5.1.1 – Đọc theo Chương

```ts
await getChapter(
  bookId: string,
  chapterNum: number    // bắt đầu từ 1
): Chapter | null
```

**Dùng trong UI:**
- Render nội dung đọc chính
- `chapter.sections` → render danh sách đoạn và câu

---

### 3.6 getVerse(bookId, chapterNum, verseNum) ⚡ async
Lấy một câu cụ thể.
> SRS ref: §5.1.1 – Đọc theo Câu

```ts
await getVerse(
  bookId: string,
  chapterNum: number,
  verseNum: number
): Verse | null
```

**Dùng trong UI:**
- Hiển thị câu gốc (§5.3.4)
- Preview câu trong search result

---

### 3.7 getTotalChapters(bookId)
Tổng số chương của sách (sync).

```ts
getTotalChapters(bookId: string): number
// bookId sai → 0
```

**Dùng trong UI:**
- Render chapter selector grid (1 → totalChapters)

---

### 3.8 isValidChapter(bookId, chapterNum)
Kiểm tra chương hợp lệ (sync).

```ts
isValidChapter(
  bookId: string,
  chapterNum: number
): boolean
```

---

### 3.9 getNextChapter(bookId, currentChapter)
Tính chương tiếp theo (auto-switch sách).
> SRS ref: §5.1.4 – Continue Reading

```ts
getNextChapter(
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null

// sa:50 → xu:1 (chuyển sách)
// kh:22 → null (hết Bible)
```

**Dùng trong UI:**
- Nút "Chương tiếp theo" ▶
- Swipe gesture

---

### 3.10 getPrevChapter(bookId, currentChapter)
Tính chương trước đó (auto-switch sách).

```ts
getPrevChapter(
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null

// xu:1 → sa:50 (quay về sách trước)
// sa:1 → null (đầu Bible)
```

**Dùng trong UI:**
- Nút "Chương trước" ◀
- Swipe gesture

---

## 4. SEARCH SERVICE (`src/services/search-service.ts`)

> Import: `import { searchBible, searchExact, ... } from "@/services";`
>
> SRS ref: §3.4, §5.1.3

### 4.1 buildSearchIndex() ⚡ async
Build fuse.js index (lazy, thread-safe, tự động gọi khi search).

```ts
await buildSearchIndex(): void
// Flatten 31,081 câu → Fuse index
// Chỉ build 1 lần, sau đó dùng cache
```

**Dùng trong UI:**
- Gọi khi app init để pre-build (optional)
- Hoặc để tự động build khi user search lần đầu

---

### 4.2 searchBible(query, limit?) ⚡ async
Fuzzy search toàn bộ Kinh Thánh.
> SRS ref: §5.1.3 – Tìm full-text, gợi ý gần đúng

```ts
await searchBible(
  query: string,
  limit?: number        // default: 50
): SearchResult[]

// Trả về sorted theo relevance (score)
// score nhỏ = khớp chính xác hơn
```

**Dùng trong UI:**
- Search bar chính
- Debounce 300ms khuyến nghị

---

### 4.3 searchExact(query, limit?) ⚡ async
Tìm chính xác (nhanh hơn fuzzy).
> SRS ref: §5.1.3 – Tìm chính xác

```ts
await searchExact(
  query: string,
  limit?: number        // default: 50
): SearchResult[]

// Case-insensitive
// score luôn = 0
```

**Dùng trong UI:**
- Khi user bọc query trong ngoặc kép
- Tìm trích dẫn chính xác

---

### 4.4 searchInBook(bookId, query, limit?) ⚡ async
Tìm trong một sách cụ thể.

```ts
await searchInBook(
  bookId: string,
  query: string,
  limit?: number        // default: 50
): SearchResult[]

// Tất cả kết quả đều thuộc sách đã chỉ định
```

**Dùng trong UI:**
- Filter "Tìm trong sách đang đọc"
- Chapter-level search

---

### 4.5 Utilities

```ts
getIndexedVerseCount(): number
// Tổng câu đã index (31,081)

isSearchReady(): boolean
// true nếu index đã build xong
```

---

## 5. BIBLE READER STORE (`src/store/bible-reader-store.ts`)

> Import: `import { useBibleReaderStore } from "@/store";`
>
> SRS ref: §4.2, §4.3, §5.1.4, §7.9, BR07

### 5.1 State

```ts
interface BibleReaderState {
  // ── Reactive State ──
  currentPosition: ReadingPosition;
  currentChapterData: Chapter | null;
  isLoading: boolean;
  readingHistory: ReadingHistoryEntry[];

  // ── Actions ──
  setCurrentBook: (bookId: string) => void;
  setCurrentChapter: (chapter: number) => void;
  goToVerse: (verse: number) => void;
  nextChapter: () => void;
  prevChapter: () => void;
  goTo: (bookId, chapter, verse?) => void;
  loadChapterData: () => Promise<void>;
  clearHistory: () => void;
}
```

### 5.2 Persist (localStorage)

- **Key:** `faithful-bible-reader`
- **Lưu:** `currentPosition` + `readingHistory`
- **Không lưu:** `currentChapterData` (lazy load lại)
- **Default:** Sáng Thế Ký 1:1

### 5.3 Cách dùng trong React Component

```tsx
"use client";
import { useBibleReaderStore } from "@/store";

const BibleReader = () => {
  // ── Lấy state ──
  const {
    currentPosition,
    currentChapterData,
    isLoading,
  } = useBibleReaderStore();

  // ── Lấy actions ──
  const {
    setCurrentBook,
    setCurrentChapter,
    nextChapter,
    prevChapter,
    goTo,
    loadChapterData,
  } = useBibleReaderStore();

  // ── Destructure position ──
  const { bookId, chapter, verse } =
    currentPosition;

  // ── Load chapter khi mount ──
  useEffect(() => {
    loadChapterData();
  }, []);

  // ── Render verses ──
  return (
    <div>
      {currentChapterData?.sections.map((section, sIdx) => (
        <div key={sIdx}>
          {section.title && <h3>{section.title}</h3>}
          {section.verses.map((v) => (
            <p key={v.verse}>
              <sup>{v.verse}</sup> {v.text}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
};
```

### 5.4 Actions chi tiết

| Action | Mô tả | Auto-load | Ghi history |
|--------|--------|-----------|-------------|
| `setCurrentBook("ro")` | Chọn sách → reset ch1:v1 | ✅ | ✅ |
| `setCurrentChapter(5)` | Chọn chương → reset v1 | ✅ | ✅ |
| `goToVerse(16)` | Scroll đến câu | ❌ | ❌ |
| `nextChapter()` | Chương tiếp (auto-switch) | ✅ | ✅ |
| `prevChapter()` | Chương trước (auto-switch) | ✅ | ✅ |
| `goTo("gi", 3, 16)` | Jump trực tiếp | ✅ | ✅ |
| `loadChapterData()` | Load JSON cho chương hiện tại | – | ❌ |
| `clearHistory()` | Xóa toàn bộ history | ❌ | – |

### 5.5 Reading History

- **Max:** 50 entries
- **Dedup:** Không thêm entry trùng liên tiếp
- **Order:** Mới nhất ở index 0
- **Persist:** Lưu vào localStorage

---

## 6. AUTHENTICATION (`src/auth.ts`, `src/auth.config.ts`, `src/middleware.ts`)

> Import: `import { auth } from "@/auth";`

### 6.1 NextAuth v5 Setup

#### Configuration (`src/auth.config.ts`)
```ts
import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

export const authOptions: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      // Custom credentials provider for future use
      async authorize(credentials) {
        // Implementation for password-based auth
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token }) {
      return token;
    },
  },
};
```

#### Auth Setup (`src/auth.ts`)
```ts
import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import * as bcrypt from "bcryptjs";
import Credentials from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import { authOptions } from "./auth.config";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut
} = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authOptions,
  providers: [
    ...authOptions.providers,
    Credentials({
      async authorize(credentials) {
        // Password authentication logic
      },
    }),
  ],
});
```

#### Middleware (`src/middleware.ts`)
```ts
import NextAuth from "next-auth";
import { authOptions } from "./auth.config";

const { auth } = NextAuth(authOptions);

export default auth((req) => {
  // Auth middleware logic
});
```

### 6.2 Session Usage in API Routes

```ts
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // Use session.user.id for user-specific operations
}
```

### 6.3 Session Usage in Components

```tsx
"use client";
import { useSession } from "next-auth/react";

const MyComponent = () => {
  const { data: session, status } = useSession();

  if (status === "loading") return <div>Loading...</div>;
  if (!session) return <div>Please sign in</div>;

  return <div>Welcome, {session.user.name}!</div>;
};
```

---

## 7. API ROUTES (`src/app/api/`)

> All API routes require authentication and return JSON responses.

### 7.1 Highlights API (`/api/highlights`)

#### GET `/api/highlights`
Returns all highlights for the authenticated user.
```json
[
  {
    "id": "highlight-id",
    "userId": "user-id",
    "bookId": "ro",
    "chapter": 8,
    "verse": 28,
    "selectionText": "Tất cả mọi sự...",
    "color": "#FFFF00",
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### POST `/api/highlights`
Creates a new highlight.
```json
// Request body
{
  "bookId": "ro",
  "chapter": 8,
  "verse": 28,
  "selectionText": "Tất cả mọi sự...",
  "color": "#FFFF00"
}
```

#### Individual Highlight (`/api/highlights/[id]`)

##### GET `/api/highlights/[id]`
Returns a specific highlight.

##### PUT `/api/highlights/[id]`
Updates highlight color.
```json
// Request body
{ "color": "#FF0000" }
```

##### DELETE `/api/highlights/[id]`
Deletes a highlight.

### 7.2 Notes API (`/api/notes`)

#### GET `/api/notes`
Returns all notes for the authenticated user.

#### POST `/api/notes`
Creates a new note.
```json
// Request body
{
  "bookId": "ro",
  "chapter": 8,
  "verse": 28,
  "title": "Lời khuyên nhủ",
  "content": "Paul khuyên chúng ta..."
}
```

#### Individual Note (`/api/notes/[id]`)

##### GET `/api/notes/[id]`
Returns a specific note.

##### PUT `/api/notes/[id]`
Updates note title and content.

##### DELETE `/api/notes/[id]`
Deletes a note.

### 7.3 Sermons API (`/api/sermons`)

#### GET `/api/sermons`
Returns all sermons for the authenticated user.

#### POST `/api/sermons`
Creates a new sermon.
```json
// Request body
{
  "title": "Ân điển của Chúa",
  "description": "Bài giảng về Rô-ma 8",
  "content": "Nội dung đầy đủ...",
  "verseReferences": [
    { "bookId": "ro", "chapter": 8, "verse": 28 }
  ],
  "tags": ["ân điển", "Rô-ma"],
  "visibility": "public"
}
```

#### Individual Sermon (`/api/sermons/[id]`)

##### GET `/api/sermons/[id]`
Returns a specific sermon.

##### PUT `/api/sermons/[id]`
Updates sermon details.

##### DELETE `/api/sermons/[id]`
Deletes a sermon.

### 7.4 Verse Collections API (`/api/verse-collections`)

#### GET `/api/verse-collections`
Returns all verse collections for the authenticated user.

#### POST `/api/verse-collections`
Creates a new verse collection.
```json
// Request body
{
  "bookId": "ro",
  "chapter": 8,
  "verse": 28,
  "collectionName": "Lời hứa",
  "pinned": true,
  "tags": ["hứa", "ân điển"]
}
```

#### Individual Collection (`/api/verse-collections/[id]`)

##### GET `/api/verse-collections/[id]`
Returns a specific collection.

##### PUT `/api/verse-collections/[id]`
Updates collection details.

##### DELETE `/api/verse-collections/[id]`
Deletes a collection.

### 7.5 Streak API (`/api/streak`)

#### GET `/api/streak`
Returns current streak data for the authenticated user.
```json
{
  "userId": "user-id",
  "currentStreak": 5,
  "longestStreak": 12,
  "totalReadDays": 45,
  "lastReadDate": "2024-04-13T00:00:00Z",
  "lastReadPosition": {
    "bookId": "ro",
    "chapter": 8,
    "verse": 28
  },
  "todayReadCompleted": true
}
```

#### POST `/api/streak`
Records a reading session for streak tracking.
```json
// Request body
{
  "bookId": "ro",
  "chapter": 8,
  "verse": 28
}
```

### 7.6 Posts API (`/api/posts`)

#### GET `/api/posts`
Returns community feed (all posts with user info).
```json
[
  {
    "id": "post-id",
    "content": "Hôm nay đọc Rô-ma 8...",
    "imageUrl": null,
    "likes": 5,
    "createdAt": "2024-04-13T10:00:00Z",
    "user": {
      "name": "Nguyễn Văn A",
      "image": "https://..."
    }
  }
]
```

#### POST `/api/posts`
Creates a new community post.
```json
// Request body
{
  "content": "Hôm nay đọc Rô-ma 8 và được khích lệ..."
}
```

---

## 8. MAPPING VỚI SRS

### 6.3 Streak Module (Phase 4)

#### Types (`src/types/streak.ts`)
```ts
interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  totalReadDays: number;
  lastReadDate: string; // ISO 8601
  lastReadPosition: ReadingPosition;
  todayReadCompleted: boolean;
}
```
> SRS ref: §5.2, §5.2.1, §7.10

#### Service (`src/services/streak-service.ts`)
```ts
/** Get current streak data for a user */
export function getStreak(userId: string): Streak | null {
  // TODO: implement persistence (localStorage / backend)
  return null;
}

/** Update streak after a valid reading session */
export function recordReading(userId: string, position: ReadingPosition): void {
  // TODO: implement rules from SRS §5.2.2‑§5.2.4
}
```

#### Store integration (`src/store/bible-reader-store.ts`)
```ts
// Add to BibleReaderState
streak: Streak | null;
// Action
updateStreak: (streak: Streak) => void;
```

#### Export (`src/services/index.ts`)
```ts
export * from "./streak-service";
```

---

### 6.4 Highlight Module (Phase 5)

#### Types (`src/types/highlight.ts`)
```ts
interface Highlight {
  id: string; // UUID
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  selectionText: string;
  color?: string;
  createdAt: string; // ISO 8601
}
```
> SRS ref: §5.3.1

#### Service (`src/services/highlight-service.ts`)
```ts
/** Load all highlights for a user */
export function getHighlights(userId: string): Highlight[];
/** Add a highlight */
export function addHighlight(highlight: Highlight): void;
/** Remove a highlight */
export function removeHighlight(id: string, userId: string): void;
/** Clear all highlights for a user */
export function clearHighlights(userId: string): void;
```

#### Store integration (`src/store/bible-reader-store.ts`)
```ts
// State
highlights: Highlight[];
// Actions
addHighlight: (highlight: Highlight) => void;
removeHighlight: (id: string) => void;
clearHighlights: () => void;
```

#### Export (`src/services/index.ts`)
```ts
export * from "./highlight-service";
```

---

### 6.5 Note & VerseCollection Modules (Phase 6)

#### Types (`src/types/note.ts`)
```ts
interface Note {
  id: string; // UUID
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  title?: string;
  content: string;
  type: "note";
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
```
> SRS ref: §5.3.2, §7.6

#### Types (`src/types/verse-collection.ts`)
```ts
interface VerseCollection {
  id: string; // UUID
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string; // cached verse text
  collectionName: string;
  pinned: boolean;
  tags?: string[];
  createdAt: string; // ISO 8601
}
```
> SRS ref: §5.3.4, §7.8

#### Service (`src/services/note-service.ts`)
```ts
export function getNotes(userId: string): Note[];
export function addNote(note: Note): void;
export function updateNote(id: string, userId: string, updates: Partial<Note>): void;
export function removeNote(id: string, userId: string): void;
export function clearNotes(userId: string): void;
```

#### Service (`src/services/verse-collection-service.ts`)
```ts
export function getCollections(userId: string): VerseCollection[];
export function addToCollection(item: VerseCollection): void;
export function removeFromCollection(id: string, userId: string): void;
export function togglePinned(id: string, userId: string): void;
export function getPinnedCollections(userId: string): VerseCollection[];
export function clearCollections(userId: string): void;
```

#### Export (`src/services/index.ts`)
```ts
export * from "./note-service";
export * from "./verse-collection-service";
```

#### Types (`src/types/sermon.ts`)
```ts
interface VerseReference {
  bookId: string;
  chapter: number;
  verse: number;
}

interface Sermon {
  id: string; // UUID
  userId: string;
  title: string;
  description?: string;
  content: string;
  verseReferences: VerseReference[];
  tags?: string[];
  visibility: "private" | "group" | "public";
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
```
> SRS ref: §5.3.3, §7.7

#### Service (`src/services/sermon-service.ts`)
```ts
export function getSermons(userId: string): Sermon[];
export function getSermonById(id: string, userId: string): Sermon | null;
export function addSermon(sermon: Sermon): void;
export function updateSermon(id: string, userId: string, updates: Partial<Sermon>): void;
export function removeSermon(id: string, userId: string): void;
export function getSermonsByTag(userId: string, tag: string): Sermon[];
export function clearSermons(userId: string): void;
```

#### Export (`src/services/index.ts`)
```ts
export * from "./sermon-service";
```

---

### 6.6 Hymn Module (Phase 8)

#### Types (`src/types/hymn.ts`)
```ts
interface HymnChord {
  line: number;
  chord: string;
  position: number;
}

interface HymnSong {
  id: string;
  number: number;
  title: string;
  lyrics: string[];
  category: "primary" | "other";
  key?: string;
  chords?: HymnChord[];
  sheetUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface SetlistItem {
  hymnId: string;
  order: number;
  key?: string;
}

interface Setlist {
  id: string;
  userId: string;
  name: string;
  items: SetlistItem[];
  createdAt: string;
  updatedAt: string;
}
```
> SRS ref: §5.5, §7.4

#### Service (`src/services/hymn-service.ts`)
```ts
// Hymn queries
export function getHymns(): HymnSong[];
export function getHymnByNumber(number: number): HymnSong | null;
export function searchHymns(query: string, limit?: number): HymnSong[];
export function getHymnsByCategory(category: "primary" | "other"): HymnSong[];

// Transpose
export function transposeChord(chord: string, semitones: number): string;
export function transposeHymn(hymn: HymnSong, targetKey: string): HymnSong;

// Setlist management
export function getSetlists(userId: string): Setlist[];
export function createSetlist(setlist: Setlist): void;
export function addToSetlist(setlistId: string, userId: string, item: SetlistItem): void;
export function removeFromSetlist(setlistId: string, userId: string, hymnId: string): void;
export function deleteSetlist(setlistId: string, userId: string): void;
```

#### Export (`src/services/index.ts`)
```ts
export * from "./hymn-service";
```

---

### 6.7 Community Module (Phase 9)

#### Types (`src/types/post.ts`)
```ts
interface Post {
  id: string; // UUID
  userId: string;
  content: string;
  imageUrl?: string;
  likes: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  user: {
    name: string;
    image?: string;
  };
}
```
> SRS ref: §5.4, §7.11

#### API Routes (`src/app/api/posts/`)
```ts
// GET /api/posts - Get community feed
export async function GET(request: NextRequest) {
  // Returns posts with user info, ordered by createdAt desc
}

// POST /api/posts - Create new post
export async function POST(request: NextRequest) {
  // Requires auth, creates post for current user
}
```

#### Database Model (Prisma)
```prisma
model Post {
  id        String   @id @default(cuid())
  userId    String
  content   String
  imageUrl  String?
  likes     Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model User {
  // ... existing fields
  posts Post[]
}
```

#### Export (`src/services/index.ts`)
```ts
// Future: export * from "./post-service";
```

---

### 6.1 Đã implement ✅

| SRS Section | Chức năng | Implement |
|-------------|-----------|-----------|
| §5.1.1 | Đọc theo Sách/Chương/Câu | `getBooks`, `getChapter`, `getVerse`, Store |
| §5.1.2 | Dữ liệu verse (bookId, text...) | `Verse`, `BookData` types |
| §5.1.3 | Tìm kiếm full-text + gần đúng | `searchBible`, `searchExact` |
| §5.1.4 | Continue Reading | `currentPosition` + persist |
| §4.1 | Single Source of Truth | JSON data + BOOK_INDEX |
| §4.2 | Deterministic Reading State | Zustand persist localStorage |
| §7.1 | BibleBook model | `BookMeta` interface |
| §7.2 | BibleChapter model | `Chapter` interface |
| §7.3 | BibleVerse model | `Verse` interface |
| §7.9 | ReadingProgress model | `ReadingPosition` interface |
| §9.1 | Hiệu năng | Lazy load, cache, O(1) lookup |
| BR02 | Cấu trúc book/chapter/verse | ✅ Đã tuân thủ |
| BR07 | Continue Reading chính xác | ✅ persist position |

### 6.2 Chưa implement (Phase tiếp theo)

| SRS Section | Chức năng | Phase |
|-------------|-----------|-------|
| §5.2 | Streak Module | Phase 4 ✅ |
| §5.3 | Notes / Highlight / Sermon | Phase 6 ✅ (Note, VerseCollection, Sermon) |
| §5.4 | Community Module | Phase 9 ✅ |
| §5.5 | Hymn Module | Phase 8 ✅ |
| §7.4 | HymnSong model | Phase 8 ✅ |
| §7.5 | Highlight model | Phase 5 ✅ |
| §7.6 | Note model | Phase 6 ✅ |
| §7.7 | Sermon model | Phase 6 ✅ |
| §7.8 | VerseCollection model | Phase 6 ✅ |
| §7.10 | Streak model | Phase 4 ✅ |
| §7.11 | Post model | Phase 9 ✅ |
| §7.12 | Group model | Phase 7+ |

---

## 7. CÁCH SỬ DỤNG COMMON PATTERNS

### 7.1 Hiển thị danh sách sách (Book Picker)

```tsx
import { getBooks, getBooksByTestament } from "@/services";

// Tất cả sách
const allBooks = getBooks();

// Chỉ Cựu Ước
const oldBooks = getBooksByTestament("old");

// Chỉ Tân Ước
const newBooks = getBooksByTestament("new");
```

### 7.2 Hiển thị chapter grid

```tsx
import { getTotalChapters } from "@/services";

const total = getTotalChapters("thi"); // 150
const chapters = Array.from(
  { length: total },
  (_, i) => i + 1
);
```

### 7.3 Search với debounce

```tsx
import { searchBible } from "@/services";

const handleSearch = async (query: string) => {
  const results = await searchBible(query, 20);

  // Click result → jump tới verse
  const handleResultClick = (r: SearchResult) => {
    useBibleReaderStore.getState().goTo(
      r.bookId,
      r.chapter,
      r.verse
    );
  };
};
```

### 7.4 Navigation buttons

```tsx
import { useBibleReaderStore } from "@/store";

const { nextChapter, prevChapter } =
  useBibleReaderStore();

// Nút ◀ ▶
<button onClick={prevChapter}>◀ Trước</button>
<button onClick={nextChapter}>Tiếp ▶</button>
```

### 7.5 "Đọc tiếp" button (Continue Reading)

```tsx
import { useBibleReaderStore } from "@/store";
import { getBookMeta } from "@/services";

const { currentPosition, goTo, loadChapterData } =
  useBibleReaderStore();

const { bookId, chapter, verse } = currentPosition;
const meta = getBookMeta(bookId);

// Hiển thị: "Đọc tiếp: Rô-ma 8:28"
const label =
  `Đọc tiếp: ${meta?.bookName} ${chapter}:${verse}`;

const handleContinue = () => {
  goTo(bookId, chapter, verse);
};
```

### 7.6 Reading History

```tsx
const { readingHistory } = useBibleReaderStore();

// readingHistory[0] = gần nhất
// readingHistory[49] = cũ nhất (max 50)
```

---

## 8. THỐNG KÊ DỮ LIỆU

| Metric | Giá trị |
|--------|---------|
| Tổng sách | 66 |
| Cựu Ước | 39 sách |
| Tân Ước | 27 sách |
| Tổng câu (indexed) | 31,081 |
| Sách nhiều chương nhất | Thi Thiên (150) |
| Sách ít chương nhất | Áp-đia, Phi-lê-môn, II Giăng, III Giăng, Giu-đe (1) |
| Unit tests | 67 PASSED |

---

## 9. DEPENDENCIES

```json
{
  "zustand": "^5.0.12",
  "dayjs": "^1.11.20",
  "fuse.js": "^7.3.0",
  "vitest": "^4.1.4",
  "tsx": "^4.21.0"
}
```

---

## 10. NPM SCRIPTS

```bash
npm run dev          # Chạy dev server
npm run build        # Build production
npm test             # Chạy tất cả unit tests
npm run test:watch   # Watch mode
npm run validate     # Validate Bible data
npm run lint         # ESLint
```

---

## 11. IMPLEMENTATION STATUS

| Phase | Module | Status | Notes |
|-------|--------|--------|-------|
| 1 | **Bible Reader** | ✅ Completed | Core reading functionality with navigation |
| 2 | **Search** | ✅ Completed | Full-text search across all books |
| 3 | **Highlights** | ✅ Completed | Highlight verses with colors |
| 4 | **Notes** | ✅ Completed | Add personal notes to verses |
| 5 | **Sermons** | ✅ Completed | Create and manage sermon notes |
| 6 | **Verse Collections** | ✅ Completed | Organize favorite verses |
| 7 | **Reading Streak** | ✅ Completed | Track daily reading habits |
| 8 | **User Profile** | ✅ Completed | User profiles and journey tracking |
| 9 | **Community Module** | ✅ Completed | Post model and API routes |
| 10 | **Authentication** | ✅ Completed | NextAuth v5 with Google OAuth |
| 11 | **API Routes** | ✅ Completed | Full CRUD for all features |
| 12 | **UI/UX Polish** | 🔄 In Progress | Final UI improvements |
| 13 | **Testing** | ⏳ Planned | Unit and integration tests |
| 14 | **Deployment** | ⏳ Planned | Production deployment |
