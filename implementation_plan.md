# 🚀 Implementation Plan – Trung Tín (NextJS Bible App)

## 🎯 Mục tiêu

Xây dựng ứng dụng đọc Kinh Thánh & Thánh Ca với kiến trúc rõ ràng, scalable, dễ maintain.

---

# 🧱 PHASE 0 – PROJECT SETUP

## 0.1 Khởi tạo project

* Tạo project NextJS
* Cấu hình TypeScript
* Setup ESLint + Prettier

## 0.2 Cài dependencies

* State: zustand
* Date: dayjs
* Search: fuse.js
* Utils: lodash (optional)

## 0.3 Cấu trúc thư mục

```
/src
  /data          # JSON Bible
  /services      # data access
  /store         # state management
  /features      # business logic
  /components    # UI components
  /app           # NextJS routes
  /types         # Type definitions
```

---

# 📚 PHASE 1 – DATA LAYER

## 1.1 Định nghĩa types

* Verse
* Chapter
* Book

## 1.2 Import JSON Bible

* Đặt vào `/src/data/bible/*.json`

## 1.3 Tạo Data Service

### Functions cần có:

* `getBooks()`
* `getBook(bookId)`
* `getChapter(bookId, chapter)`
* `getVerse(bookId, chapter, verse)`

## 1.4 Validate data

* Đảm bảo:

  * Không thiếu chapter
  * Verse đúng thứ tự
  * Không text rỗng

---

# 🧠 PHASE 2 – CORE ENGINE

## 2.1 Bible Reader Engine

### Implement:

* setCurrentBook(bookId)
* setCurrentChapter(chapter)
* nextChapter()
* prevChapter()
* goToVerse(verse)

## 2.2 Navigation Logic

* Tự động chuyển chương khi next
* Giữ trạng thái khi reload

## 2.3 State Management (Zustand)

### Store gồm:

* currentBook
* currentChapter
* currentVerse
* readingHistory

---

# 🔍 PHASE 3 – SEARCH SYSTEM

## 3.1 Index data

* Flatten toàn bộ Bible:

```
{ bookId, chapter, verse, text }
```

## 3.2 Implement search

* Dùng fuse.js
* Search theo:

  * text
  * từ khóa

## 3.3 Output format

```
{
  bookId,
  chapter,
  verse,
  text
}
```

## 3.4 Navigation từ search

* Click result → jump tới verse

---

# 📝 PHASE 4 – NOTE SYSTEM

## 4.1 Data structure

```
{
  id,
  bookId,
  chapter,
  verse,
  content,
  type: "note" | "sermon" | "highlight"
}
```

## 4.2 Features

* Highlight verse
* Thêm ghi chú
* Lưu câu gốc

## 4.3 Storage

* localStorage (phase đầu)
* Có thể nâng cấp DB sau

---

# 🔥 PHASE 5 – STREAK SYSTEM

## 5.1 Data model

```
{
  lastReadDate,
  streakCount,
  lastPosition: {
    bookId,
    chapter,
    verse
  }
}
```

## 5.2 Logic

* Nếu đọc hôm nay:

  * tăng streak
* Nếu bỏ 1 ngày:

  * reset streak

## 5.3 Feature

* Nút "Đọc tiếp"
* Highlight chương đang đọc

---

# 📊 PHASE 6 – PROGRESS TRACKING

## 6.1 Track reading

* Lưu chapter đã đọc
* % hoàn thành sách

## 6.2 Resume reading

* Tự động quay lại vị trí cuối

---

# 🎨 PHASE 7 – UI IMPLEMENTATION

## 7.1 Reader Page

* Dropdown chọn sách
* Dropdown chọn chương
* Render verses

## 7.2 Verse Interaction

* Click verse:

  * highlight
  * open menu:

    * ghi chú
    * lưu câu gốc

## 7.3 Search Page

* Input search
* List kết quả
* Click để jump

## 7.4 Streak UI

* Hiển thị streak
* Button đọc tiếp

## 7.5 Thánh Ca Page

* Search bài hát
* Hiển thị sheet nhạc
* Transpose tone
* Auto scroll

---

# ⚡ PHASE 8 – OPTIMIZATION

## 8.1 Performance

* Lazy load JSON
* Split theo book
* Virtual scroll (nếu cần)

## 8.2 Storage

* localStorage → IndexedDB (optional)

## 8.3 Routing

* Dynamic route:

```
/bible/[bookId]/[chapter]
```

## 8.4 SEO

* Metadata cho từng chapter
* URL thân thiện

---

# 🔐 PHASE 9 – DISCUSSION SYSTEM (OPTIONAL)

## 9.1 Features

* Post bài viết
* Comment
* Group private

## 9.2 Permissions

* Public
* Private (invite)

---

# 🚀 PHASE 10 – FINALIZATION

## 10.1 Testing

* Test navigation
* Test search
* Test note & streak

## 10.2 Fix bug

## 10.3 Deploy

* Vercel

---

# 🧠 KIẾN TRÚC TỔNG THỂ

```
DATA (JSON)
   ↓
SERVICE (data access)
   ↓
STORE (zustand)
   ↓
FEATURE (logic)
   ↓
UI (NextJS)
```

---

# 🎯 NGUYÊN TẮC QUAN TRỌNG

* Không build UI trước logic
* Tách rõ:

  * Data
  * Logic
  * UI
* Mỗi feature là 1 module độc lập
* Interface phải ổn định trước khi scale

---

# ✅ OUTPUT KỲ VỌNG

* Bible Reader hoàn chỉnh
* Search nhanh
* Note + Highlight
* Streak hoạt động
* UI mượt, dễ dùng

---

# 🔥 GHI CHÚ CUỐI

Plan này được thiết kế để:

* Dễ scale
* Dễ maintain
* Tối ưu cho dev solo + AI hỗ trợ

Bạn có thể implement từng phase độc lập mà không phá vỡ hệ thống tổng thể.
