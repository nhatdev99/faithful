# Faithful — Trung Tín

> *“Ấy là nhờ sự nhân từ Đức Giê-hô-va mà chúng ta chưa tuyệt. Vì sự thương xót của Ngài chẳng dứt; Mỗi buổi sáng thì lại mới luôn, sự thành tín Ngài là lớn lắm.”* — **Ca Thương 3:22–23**

**Faithful — Trung Tín** là dự án ứng dụng **Kinh Thánh & Nhật ký thuộc linh cá nhân 100% offline** (iOS / Android qua Expo React Native) cùng **Website giới thiệu & ứng dụng web** (Next.js 16 App Router), được thiết kế theo ngôn ngữ thẩm mỹ *Sacred Grace* tối giản, tĩnh lặng và tập trung hoàn toàn vào việc đồng hành cùng Lời Chúa mỗi ngày.

- **Cài đặt trên iPhone / iPad (`.ipa` unsigned Pre-release):** Xem hướng dẫn từng bước tại [docs/INSTALL_IOS_IPA.md](./docs/INSTALL_IOS_IPA.md) hoặc trang `/install` trên website.
- **Tải tệp `.ipa` mới nhất:** [GitHub Releases (Pre-release)](https://github.com/nhatdev99/faithful/releases)

---

## Tính năng chính của ứng dụng di động (`mobile/`)

Toàn bộ dữ liệu Kinh Thánh (66 sách, 1.189 chương — Bản Truyền Thống 1925) và toàn bộ dữ liệu thuộc linh cá nhân được lưu trực tiếp trong **SQLite cục bộ trên thiết bị**, **không cần đăng nhập, không cần mạng, không quảng cáo**.

### 1. Đọc & Tra cứu Kinh Thánh 100% Offline
- **Trọn bộ 66 sách Kinh Thánh** (`bible_content.db`) biên dịch sẵn, mở chương tức thì không độ trễ.
- **Hai chế độ đọc tối ưu**: *Liền mạch* (như sách Kinh Thánh in truyền thống) và *Từng câu* (tối ưu với `@shopify/flash-list` v2, không giật hay nhảy vị trí khi thao tác).
- **3 bảng màu nền bảo vệ mắt**: Sáng (Giấy ngà `#f6f6ea`), Giấy cũ (Sepia), và Ban đêm (Dark) kèm tùy chỉnh cỡ chữ & giãn dòng.
- **Tra cứu tức thì SQLite FTS5**: tìm theo từ khóa tiếng Việt (có dấu hoặc không dấu) và nhận diện nhanh địa chỉ trích dẫn (ví dụ `Giăng 3:16`, `Thi 23:1-4`, `Ca Thương 3:22-23`).
- **Tương tác ngay trên câu Kinh Thánh**: Đánh dấu 5 màu (*Vàng ánh, Xanh lá dịu, Xanh trời, Hồng nhạt, Hổ phách*), Lưu vào bộ sưu tập **Câu gốc**, Tạo **Ghi chú suy ngẫm**, Sao chép có trích dẫn chuẩn và Chia sẻ hình ảnh.

### 2. Nhật ký thuộc linh & Động lực duy trì thói quen cá nhân
- **Góc Check-in nhanh “Hôm nay với Chúa”**: Chọn 1 trong 5 trạng thái tâm linh (*Bình an, Biết ơn, Mệt mỏi, Lo âu, Cần soi sáng*) để nhận ngay câu Kinh Thánh an ủi/khích lệ nguyên văn từ Kinh Thánh cùng ô ghi nhanh một dòng cảm tạ hoặc lời cầu nguyện.
- **Nhật ký hành trình & Lịch nhiệt cả năm (`/journey`)**: Bản đồ mật độ sinh hoạt thuộc linh theo *Tháng này*, *16 tuần* và *Cả năm*. Chạm vào bất kỳ ô ngày nào để xem lại trọn vẹn Check-in tâm trạng, các chương đã đọc, câu đánh dấu, ghi chú và bài giảng của đúng ngày hôm đó.
- **Bản đồ tiến độ 66 sách Kinh Thánh (`/bible-progress`)**: Lưới trực quan 39 sách Cựu Ước & 27 sách Tân Ước với thanh tiến độ, bộ lọc trạng thái, lưới chương chi tiết, nút 1 chạm *“Đọc tiếp chương X”* và thông báo chúc mừng khi đọc trọn một cuốn sách.
- **Chuỗi ngày đọc & 9 cấp Khí Giới Đức Chúa Trời**: Tự động ghi nhận phiên đọc hằng ngày, đồng hành cùng 9 món Khí Giới theo *Ê-phê-sô 6:10–18*.
- **Nhắc nhở thông minh & Khiên Ân Điển**:
  - Hỗ trợ khung giờ **Nhắc buổi sáng** (kèm câu Kinh Thánh khích lệ) và **Nhắc buổi tối thông minh** (**tự động bỏ qua tối hôm nay nếu bạn đã đọc xong**), kèm cảnh báo giữ chuỗi cuối ngày.
  - **Khiên Ân Điển (Grace Shield)**: Tự động nối cầu bảo vệ chuỗi đọc không bị đứt nếu bạn lỡ bận đột xuất đúng 1 ngày (áp dụng khi chuỗi đạt từ 3 ngày trở lên, hồi lại mỗi 14 ngày).
- **Ký ức Thành Tín**: Tự động nhắc lại nhẹ nhàng trên Trang chủ những lời cảm tạ, ghi chú suy ngẫm hoặc câu Kinh Thánh bạn từng lưu cách đây 1 tuần, 1 tháng, 3 tháng hoặc 1 năm.

### 3. Chia sẻ ảnh câu Kinh Thánh & Trình cắt ảnh riêng
- **Nhiều mẫu thiệp Sacred Grace**: Giấy ngà, Xanh đêm, Vàng cổ điển, Xanh Ô-liu, Tĩnh lặng, Mẫu theo kỳ lễ và Ảnh nền cá nhân từ máy.
- **Trình cắt ảnh chuyên biệt (`PhotoCropModal`)**: Không phụ thuộc trình cắt 1:1 mặc định của hệ thống; hỗ trợ cắt theo tỷ lệ `1:1`, `4:5`, `9:16`, `3:4`, `16:9` và `Tự do`, xoay 90°, lật gương và xem trước khung chữ Kinh Thánh trực tiếp trước khi xuất.
- **Bật / Tắt mùa lễ độc lập trong Chia sẻ**: Cho phép tắt nhanh mẫu và huy hiệu mùa lễ ngay trên màn hình chia sẻ để tạo thiệp trung tính dùng quanh năm mà không thay đổi giao diện chung của ứng dụng.

### 4. Bảy Kỳ Lễ Đạo Tin Lành (Shopify Skia GPU)
- Tự động đổi sắc thái trang nhã theo lịch 7 kỳ lễ Đạo Tin Lành (Tân Niên, Mùa Thương Khó, Mùa Phục Sinh, Thăng Thiên & Ngũ Tuần, Lễ Cảm Tạ, Mùa Giáng Sinh) hoặc cho phép chọn thủ công.
- Hiệu ứng đồ họa GPU mượt mà bằng `@shopify/react-native-skia` (tuyết phủ bo góc, cây thông phát sáng, tuyết rơi 3 tầng chiều sâu…) chỉ xuất hiện tinh tế ở Trang chủ (có tùy chọn *Tắt / Tinh tế / Sinh động*), giữ màn hình Đọc Kinh Thánh luôn phẳng sạch không xao nhãng.

### 5. Học Lời Chúa, Lưu bài giảng WYSIWYG & Sao lưu cục bộ
- **Lưu bài giảng chuyên biệt (WYSIWYG + Ảnh bìa + Trang đọc Blog)**:
  - Trình soạn thảo trực quan thuần native (`react-native-enriched-html`) trên tuyến toàn màn hình `/sermon/edit` chống tắt nhầm, có thanh công cụ cố định bám sát bàn phím (tiêu đề, đậm/nghiêng/gạch chân, màu chữ & tô sáng, danh sách hộp kiểm, trích dẫn, chèn ảnh minh họa).
  - Hỗ trợ **trích dẫn một lần nhiều câu Kinh Thánh liên tiếp** (vd: *Thi Thiên 4:1–4*), chọn **mẫu dàn ý bài giảng**, **nhập nhanh từ tệp (`.txt`, `.md`, `.html`)** hoặc dán từ bộ nhớ tạm.
  - **Tự động lưu bản nháp phục hồi**, phân loại *Đã lưu / Bản nháp / Đã ghim*, chọn & cắt **ảnh bìa 16:9** bằng `PhotoCropModal` (hoặc 6 bìa nghệ thuật sẵn có).
  - **Trang đọc Blog (`/sermon/[id]`)** dễ đọc với ảnh bìa tràn viền, thanh tiến độ đọc, chỉnh cỡ chữ `A-/A+`, mục lục tự sinh, thẻ Kinh Thánh nền tảng mở popup offline và xuất bài sang `.html` / `.md` / `.txt`.
- **Bộ sưu tập Câu gốc & Ghi chú suy ngẫm** gom gọn trong tab *Học Lời Chúa*.
- **Sao lưu & Khôi phục JSON (Schema v4)**: Đóng gói toàn bộ hồ sơ, chuỗi ngày, lịch sử đọc, đánh dấu, ghi chú, câu gốc, bài giảng (kèm ảnh bìa, diễn giả, trạng thái nháp/ghim), check-in tâm trạng và ngày Khiên Ân Điển thành 1 tệp JSON cục bộ (tương thích ngược hoàn toàn với các tệp sao lưu v1, v2 và v3).

---

## Website Faithful — Trung Tín (`src/`)

Website Next.js 16 App Router bao gồm:
- **`/` — Landing Page Faithful — Trung Tín**: Trang giới thiệu sứ điệp trung tín, bền đỗ, trông cậy, nương tựa vào Chúa cùng sự che chở, quyền năng, an ủi, tâm vấn và hướng dẫn của Ngài với 100% câu Kinh Thánh trích nguyên văn từ `bible_content.db`.
- **`/install` — Trang hướng dẫn cài đặt `.ipa` unsigned**: Trình bày đầy đủ 4 cách cài đặt sideload, bật Developer Mode và hỏi đáp.
- **`/app` và các tuyến ứng dụng web (`/bible`, `/hymns`, `/notes`, `/sermons`, `/community`, `/profile`, `/donate`, `/login`, `/register`)**: Không gian web app đọc Kinh Thánh, Thánh Ca và đồng hành trực tuyến (nằm gọn trong Route Group `src/app/(app)/`).

---

## Cấu trúc dự án

```text
faithful/
├── mobile/                        # Ứng dụng di động 100% offline (Expo SDK 58 / RN 0.88)
│   ├── assets/db/bible_content.db # Cơ sở dữ liệu Kinh Thánh 66 sách (SQLite + FTS5)
│   ├── scripts/                   # Script sinh bible_content.db
│   └── src/
│       ├── app/                   # Expo Router screens ((tabs), journey, bible-progress, share-verse, backup...)
│       ├── components/            # UI, Bible reader, Home cards, Share & PhotoCropModal, Skia Seasonal
│       ├── constants/             # Book index, liturgical calendar, themes, mood scriptures, armor tiers
│       ├── db/                    # SQLite adapters & idempotent migrations (Schema v3)
│       ├── services/              # Offline services (bible, journal, streak, notifications, backup...)
│       ├── store/                 # Zustand persisted stores
│       └── __tests__/             # Bộ test tự động Vitest (47 tests)
├── src/                           # Website Next.js 16 (App Router + Tailwind CSS 4)
│   ├── app/
│   │   ├── page.tsx               # Landing Page Faithful — Trung Tín (/)
│   │   ├── install/page.tsx       # Hướng dẫn cài .ipa unsigned (/install)
│   │   ├── (app)/                 # Route Group chứa Web App (/app, /bible, /hymns, /notes...)
│   │   └── api/                   # Route Handlers
│   ├── data/                      # Kinh Thánh & trích dẫn xác minh cho Landing Page
│   └── proxy.ts                   # Next.js 16 Proxy (session & route handling)
├── docs/
│   └── INSTALL_IOS_IPA.md         # Hướng dẫn chi tiết cài bản iOS unsigned .ipa
└── .github/workflows/
    └── ios-unsigned-ipa.yml       # CI/CD tự động build & phát hành Pre-release .ipa trên macOS-26
```

---

## Công nghệ sử dụng

| Phần dự án | Công nghệ cốt lõi |
| :--- | :--- |
| **Mobile App (`mobile/`)** | Expo SDK 58, React Native 0.88, TypeScript, Expo Router, `expo-sqlite` (FTS5 + Schema v3), `@shopify/flash-list` v2, `@shopify/react-native-skia`, `react-native-reanimated`, `expo-image-manipulator`, `expo-notifications`, Zustand, Vitest |
| **Website (`src/`)** | Next.js 16.2 (App Router & `proxy.ts`), React 19, TypeScript, Tailwind CSS 4, Lucide Icons, Supabase (Auth/DB cho bản web) |
| **CI/CD iOS** | GitHub Actions (`macos-26`, Xcode 26.4+), đóng gói `Release` unsigned `.ipa` tự động lên GitHub Pre-releases |

---

## Phát triển & Kiểm thử cục bộ

### 1. Chạy & kiểm thử Mobile App (`mobile/`)
```bash
cd mobile
npm install --legacy-peer-deps
npm run build:db       # Sinh lại bible_content.db nếu thay đổi dữ liệu nguồn
npm run typecheck      # Kiểm tra TypeScript
npm run lint           # Kiểm tra ESLint / React Compiler
npm test               # Chạy toàn bộ test Vitest
npx expo start         # Mở Expo Dev Server (iOS / Android / Web)
```

### 2. Chạy Website Next.js (thư mục gốc)
```bash
npm install
npm run dev            # Mở tại http://localhost:3000
npm run lint           # Kiểm tra ESLint
npm run build          # Build production Next.js 16
```

> Lưu ý: Để sử dụng đầy đủ tính năng đăng nhập & đồng bộ dữ liệu trên bản Web (`/app`, `/community`, `/notes`), tạo tệp `.env.local` với các khóa Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Trang Landing Page (`/`) và hướng dẫn cài đặt (`/install`) hoạt động hoàn toàn độc lập không cần biến môi trường.

---

## Bản quyền

Dự án cá nhân phát triển phục vụ đời sống tĩnh nguyện và học Lời Chúa. Mọi ý kiến đóng góp hoặc báo lỗi vui lòng mở Issue tại repository.
