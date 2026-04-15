# Software Requirement Specification (SRS)
# Product: Trung Tín
# Type: Next.js Bible & Hymn Web Application

---

## 1. Tổng quan

### 1.1 Mô tả sản phẩm
Trung Tín là một ứng dụng web xây dựng bằng Next.js, phục vụ nhu cầu:
- Đọc Kinh Thánh theo sách, đoạn, câu
- Tìm kiếm nhanh theo trích dẫn và nội dung
- Ghi chú, highlight, tạo bài giảng, lưu câu gốc
- Đăng bài thảo luận cá nhân hoặc trong nhóm private
- Tra cứu, trình diễn và hát Thánh Ca
- Theo dõi thói quen đọc Kinh Thánh hằng ngày bằng hệ thống Streak

### 1.2 Mục tiêu sản phẩm
- Tạo một nền tảng học Kinh Thánh và sinh hoạt Cơ Đốc tập trung
- Hỗ trợ người dùng duy trì thói quen đọc Kinh Thánh hằng ngày
- Hỗ trợ cá nhân, nhóm nhỏ, ban nhạc và hội thánh trong việc sử dụng Thánh Ca
- Tạo trải nghiệm đọc, tra cứu và trình bày nội dung mạch lạc, dễ dùng

### 1.3 Phạm vi
Bao gồm:
- Bible Reader
- Bible Search
- Notes / Highlight / Sermon / Verse Collection
- Streak / Continue Reading
- Hymn Library
- Hymn Chord Display / Transpose / Auto Scroll / Auto Page Flip
- Community Post / Group / Invite

Không bao gồm ở giai đoạn đầu:
- Livestream
- AI tạo bài giảng tự động
- Marketplace
- Thanh toán
- Audio Bible đầy đủ

---

## 2. Người dùng mục tiêu

### 2.1 Guest
- Có thể đọc một số nội dung công khai
- Có thể tìm kiếm Kinh Thánh và Thánh Ca cơ bản

### 2.2 Registered User
- Đọc Kinh Thánh
- Lưu câu gốc
- Ghi chú
- Tạo bài giảng
- Tham gia bài viết cá nhân và nhóm
- Tăng streak hằng ngày

### 2.3 Group Member
- Tham gia nhóm private
- Xem, bình luận, tương tác trong phạm vi nhóm được mời

### 2.4 Admin
- Import và quản lý dữ liệu Kinh Thánh
- Import và quản lý dữ liệu Thánh Ca
- Quản lý người dùng, nhóm, nội dung vi phạm
- Cấu hình hệ thống

---

## 3. Công nghệ và kiến trúc

### 3.1 Frontend
- Next.js
- TypeScript
- TailwindCSS
- Zustand hoặc Redux Toolkit

### 3.2 Backend
- Next.js API Routes hoặc Server Actions
- REST API nội bộ
- Authentication bằng JWT hoặc session-based auth

### 3.3 Database
- PostgreSQL

### 3.4 Search
- MVP: PostgreSQL Full Text Search
- Scale: ElasticSearch hoặc Meilisearch

### 3.5 Storage
- Object storage cho sheet nhạc, file đính kèm, ảnh, tài liệu

### 3.6 Deployment
- Web deployment trên Vercel hoặc server riêng
- Cron jobs cho streak, reminder, thống kê

---

## 4. Nguyên tắc cốt lõi của hệ thống

### 4.1 Single Source of Truth
Kinh Thánh, Thánh Ca, ghi chú và bài giảng phải được lưu theo cấu trúc dữ liệu rõ ràng, có thể truy vấn theo ID, sách, chương, câu, bài hát, nhóm.

### 4.2 Deterministic Reading State
Trạng thái đọc gần nhất phải được lưu chính xác để hỗ trợ tính năng “Đọc tiếp”.

### 4.3 Non-destructive Editing
Người dùng có thể thêm ghi chú, highlight, bài giảng mà không làm thay đổi bản văn gốc.

### 4.4 Permission-based Access
Nội dung private chỉ hiển thị cho người được phép truy cập.

---

## 5. Module chức năng

---

## 5.1 Bible Module

### 5.1.1 Chức năng chính
- Đọc Kinh Thánh theo:
  - Sách
  - Chương
  - Câu
- Duyệt nội dung theo cấu trúc:
  - Book → Chapter → Verse
- Tìm kiếm:
  - Theo trích dẫn: ví dụ “Giăng 3:16”
  - Theo nội dung toàn văn
  - Theo từ khóa
- Hiển thị câu gốc
- Lưu câu yêu thích
- Highlight đoạn văn
- Gắn ghi chú vào câu hoặc đoạn

### 5.1.2 Yêu cầu dữ liệu
Mỗi câu Kinh Thánh phải có tối thiểu:
- bookId
- bookName
- chapterNumber
- verseNumber
- text
- version
- language

### 5.1.3 Tìm kiếm
Hệ thống phải hỗ trợ:
- Tìm chính xác theo book/chapter/verse
- Tìm full-text trong toàn bộ văn bản
- Gợi ý kết quả gần đúng khi user nhập thiếu định dạng

### 5.1.4 Continue Reading
- Lưu vị trí đọc cuối cùng của người dùng
- Khi quay lại app, hiển thị nút “Đọc tiếp”
- Nút này dẫn đến đúng sách, chương, câu hoặc vị trí scroll gần nhất

---

## 5.2 Streak Module

**Implemented Phase 4**

### 5.2.1 Mục tiêu
Khuyến khích người dùng đọc Kinh Thánh hằng ngày và duy trì thói quen.

### 5.2.2 Quy tắc streak
- Người dùng chỉ được cộng streak khi đạt điều kiện đọc hợp lệ trong ngày
- Mỗi ngày chỉ tính tối đa 1 streak
- Nếu bỏ qua một ngày, streak có thể bị reset theo rule hệ thống
- Có thể hỗ trợ grace day hoặc streak freeze trong tương lai

### 5.2.3 Điều kiện hợp lệ
Một phiên đọc được tính là hợp lệ khi:
- Người dùng mở nội dung Kinh Thánh
- Đọc ít nhất một ngưỡng tối thiểu:
  - số câu
  - số giây
  - hoặc một tiêu chí đọc thực tế do hệ thống cấu hình

### 5.2.4 Dữ liệu streak
- currentStreak
- longestStreak
- totalReadDays
- lastReadDate
- lastReadPosition
- todayReadCompleted

### 5.2.5 Hiển thị
- Streak hiện tại
- Streak dài nhất
- Tiến độ hôm nay
- Badge theo mốc ngày

---

## 5.3 Notes / Highlight / Sermon Module

### 5.3.1 Highlight
- Bôi đen một đoạn Kinh Thánh
- Lưu highlight theo user
- Có thể gắn tag phân loại

### 5.3.2 Ghi chú
- Ghi chú gắn với câu hoặc đoạn đã chọn
- Người dùng có thể chỉnh sửa, xóa, phân loại ghi chú

### 5.3.3 Bài giảng
Người dùng có thể tạo “Bài Giảng” gồm:
- Tiêu đề
- Mô tả
- Danh sách câu Kinh Thánh liên quan
- Nội dung chính
- Ghi chú cá nhân
- Tag chủ đề

### 5.3.4 Câu Gốc
- Lưu câu yêu thích vào mục “Câu Gốc”
- Có thể ghim, tag, phân loại và tìm kiếm lại

---

## 5.4 Community Module

### 5.4.1 Loại bài đăng
- Bài đăng cá nhân
- Bài đăng nhóm
- Bài đăng công khai nếu được cho phép

### 5.4.2 Nhóm private
- Tạo nhóm riêng tư
- Mời thành viên bằng link invite hoặc mã invite
- Chỉ thành viên được phép xem nội dung nhóm

### 5.4.3 Tương tác
- Like / Amen
- Comment
- Reply comment
- Pin bài viết quan trọng

### 5.4.4 Quyền truy cập
- Người ngoài nhóm không xem được nội dung private
- Admin nhóm có quyền duyệt thành viên, xóa bài, ghim bài

---

## 5.5 Hymn Module

### 5.5.1 Chức năng chính
- Tìm Thánh Ca theo:
  - số thứ tự bài hát
  - tên bài
  - từ khóa trong lời
- Phân loại:
  - Thánh Ca chính
  - Thánh Ca khác
- Hiển thị:
  - lời bài hát
  - sheet nhạc nếu có
  - hợp âm nếu có

### 5.5.2 Hợp âm
Hệ thống phải hỗ trợ:
- Tự động sinh hợp âm từ sheet nhạc hoặc dữ liệu đã chuẩn hóa
- Tăng tone
- Giảm tone
- Hiển thị hợp âm theo tone hiện tại

### 5.5.3 Trình diễn
- Auto scroll
- Auto page flip
- Fullscreen mode
- Chế độ phục vụ ban nhạc / hội thánh / nhóm hát

### 5.5.4 Setlist
- Tạo danh sách bài hát cho buổi nhóm, buổi thờ phượng
- Sắp xếp thứ tự bài
- Lưu preset setlist

---

## 5.6 Import & Content Management Module

### 5.6.1 Bible Import
- Admin import dữ liệu Kinh Thánh từ file có cấu trúc
- Dữ liệu phải được chuẩn hóa trước khi lưu
- Có khả năng import theo:
  - sách
  - chương
  - câu

### 5.6.2 Hymn Import
- Import toàn bộ Thánh Ca chính
- Import các bài hát ngoài Thánh Ca chính vào mục “Thánh Ca khác”
- Hỗ trợ file lời, sheet, hợp âm, metadata

### 5.6.3 Validation
- Kiểm tra trùng dữ liệu
- Kiểm tra định dạng câu/chương/bài hát
- Kiểm tra dữ liệu thiếu

---

## 6. Luồng người dùng

### 6.1 Luồng đọc Kinh Thánh
1. User mở trang Bible Reader
2. Chọn sách hoặc tìm theo trích dẫn
3. Đọc theo chương, câu
4. Hệ thống lưu progress
5. Nếu thỏa điều kiện, tăng streak
6. Hiển thị nút “Đọc tiếp” ở lần truy cập sau

### 6.2 Luồng ghi chú
1. User bôi đen một đoạn
2. Chọn hành động:
   - Ghi chú
   - Tạo bài giảng
   - Lưu câu gốc
3. Hệ thống lưu dữ liệu theo verse/selection

### 6.3 Luồng thảo luận
1. User tạo bài viết
2. Chọn phạm vi:
   - cá nhân
   - nhóm private
   - công khai nếu cho phép
3. Hệ thống kiểm tra quyền truy cập
4. Thành viên có thể comment, like, amen

### 6.4 Luồng hát Thánh Ca
1. User tìm bài theo số hoặc tên
2. Mở bài hát
3. Hệ thống hiển thị lời, hợp âm, sheet
4. User chỉnh tone
5. Hệ thống auto scroll hoặc auto page flip

### 6.5 Luồng streak
1. User đọc Kinh Thánh đủ điều kiện
2. Hệ thống ghi nhận lần đọc hợp lệ
3. Nếu là ngày mới và chưa tính streak, cộng 1
4. Cập nhật badge và progress

---

## 7. Mô hình dữ liệu

### 7.1 BibleBook
- id
- name
- order
- testament

### 7.2 BibleChapter
- id
- bookId
- chapterNumber

### 7.3 BibleVerse
- id
- bookId
- chapterNumber
- verseNumber
- text
- version

### 7.4 HymnSong
- id
- number
- title
- lyrics
- category
- key
- chords
- sheetUrl

### 7.5 Highlight
- id
- userId
- verseId
- selectionText
- color
- createdAt

### 7.6 Note
- id
- userId
- verseId
- title
- content
- type
- createdAt
- updatedAt

### 7.7 Sermon
- id
- userId
- title
- content
- verseReferences[]
- tags[]
- visibility

### 7.8 VerseCollection
- id
- userId
- verseId
- collectionName
- pinned

### 7.9 ReadingProgress
- userId
- bookId
- chapterNumber
- verseNumber
- scrollPosition
- updatedAt

### 7.10 Streak
- userId
- currentStreak
- longestStreak
- totalReadDays
- lastReadDate
- lastReadPosition
- todayReadCompleted

### 7.11 Post
- id
- userId
- groupId
- visibility
- content
- createdAt

### 7.12 Group
- id
- name
- description
- inviteCode
- ownerId
- visibility

---

## 8. Business Rules

### BR01
Người dùng phải có quyền hợp lệ mới truy cập được nội dung private của nhóm.

### BR02
Một câu Kinh Thánh phải được lưu theo cấu trúc book/chapter/verse để hỗ trợ tra cứu chính xác.

### BR03
Một highlight hoặc note không được sửa nội dung Kinh Thánh gốc.

### BR04
Câu gốc là tập con của highlight hoặc verse collection, có thể ghim và phân loại.

### BR05
Một ngày chỉ được tính tối đa một streak.

### BR06
Streak chỉ được cộng khi việc đọc đạt ngưỡng tối thiểu do hệ thống cấu hình.

### BR07
Continue Reading phải dẫn người dùng đến vị trí đọc gần nhất.

### BR08
Bài đăng private chỉ hiển thị cho thành viên được mời hoặc được phê duyệt.

### BR09
Thánh Ca phải tìm được theo số bài, tên bài và từ khóa trong lời.

### BR10
Hợp âm phải cho phép transpose lên tone hoặc xuống tone mà không làm sai cấu trúc bài.

### BR11
Import dữ liệu phải đi qua bước validation trước khi ghi vào database.

### BR12
Mọi thao tác nhạy cảm của admin phải có log.

---

## 9. Yêu cầu phi chức năng

### 9.1 Hiệu năng
- Trang đọc Kinh Thánh tải nhanh
- Search phải có độ trễ thấp
- Chuyển chapter/verse mượt
- Auto scroll không giật

### 9.2 Bảo mật
- Xác thực người dùng rõ ràng
- Phân quyền theo role
- Nội dung private phải được kiểm soát truy cập

### 9.3 Khả năng mở rộng
- Module hóa rõ ràng
- Có thể thêm bản dịch Kinh Thánh mới
- Có thể thêm tập Thánh Ca mới
- Có thể mở rộng sang mobile sau này

### 9.4 Tính ổn định dữ liệu
- Dữ liệu Kinh Thánh và Thánh Ca phải có version
- Progress và streak phải lưu chính xác theo ngày
- Backup định kỳ

---

## 10. Màn hình giao diện

### 10.1 Home
- Streak hiện tại
- Nút Đọc tiếp
- Lối tắt đến Bible Reader
- Lối tắt đến Thánh Ca
- Lối tắt đến Ghi chú / Câu Gốc

### 10.2 Bible Reader
- Danh sách sách
- Chọn chương/câu
- Highlight
- Note
- Bookmark
- Search

### 10.3 Hymn Viewer
- Tìm bài
- Xem lời
- Xem hợp âm
- Transpose
- Auto scroll / page flip

### 10.4 Notes / Sermon
- Danh sách ghi chú
- Danh sách bài giảng
- Câu gốc đã lưu

### 10.5 Community
- Feed bài viết
- Nhóm private
- Tạo bài đăng
- Bình luận

### 10.6 Profile
- Streak
- Progress đọc
- Bài đã lưu
- Nhóm đã tham gia

---

## 11. Tiêu chí nghiệm thu

### 11.1 Bible Reader
- Người dùng mở được từng sách, chương, câu
- Tìm đúng câu theo trích dẫn
- Tìm được văn bản theo keyword

### 11.2 Continue Reading
- Mở lại app phải hiển thị đúng vị trí đọc gần nhất
- Nút “Đọc tiếp” hoạt động chính xác

### 11.3 Streak
- Đọc hợp lệ trong ngày → streak tăng 1
- Không đọc tiếp ngày sau → streak bị xử lý theo rule

### 11.4 Notes / Sermon
- Bôi đen đoạn văn và lưu ghi chú thành công
- Tạo bài giảng từ verse reference thành công
- Lưu câu gốc thành công

### 11.5 Hymn
- Tìm được bài theo số và tên
- Chuyển tone hoạt động đúng
- Auto scroll / auto page flip hoạt động mượt

### 11.6 Community
- Bài private chỉ thành viên mới xem được
- Invite hoạt động đúng
- Comment / like / amen hoạt động đúng

---

## 12. Giả định

- Dữ liệu Kinh Thánh và Thánh Ca sẽ được chuẩn hóa trước khi import
- Một người dùng có thể có nhiều ghi chú, nhiều câu gốc và nhiều bài giảng
- Hệ thống ban đầu dùng một bản dịch Kinh Thánh chính
- Hợp âm và sheet nhạc có thể lưu riêng hoặc gắn cùng bài hát

---

## 13. Câu hỏi mở

- Dùng một hay nhiều bản dịch Kinh Thánh ngay từ đầu?
- Có cần cho phép nhiều nhóm con trong một nhóm lớn không?
- Streak có grace day hay freeze không?
- Có cần chia sẻ câu Kinh Thánh ra social card không?
- Có cần chế độ offline hoặc PWA ngay giai đoạn đầu không?

---

## 14. Hướng phát triển tương lai

- PWA / Offline reading
- Audio Bible
- Multi-language Bible
- Social sharing card cho verse
- AI hỗ trợ tìm câu gợi ý
- AI hỗ trợ tổng hợp bài giảng từ câu gốc
- Lịch đọc Kinh Thánh theo ngày
- Reminder và notification
- Đồng bộ đa thiết bị