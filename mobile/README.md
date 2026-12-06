# Trung Tín — Bản Di Động (React Native / Expo, 100% Ngoại Tuyến)

Ứng dụng đọc Kinh Thánh, học Lời Chúa và chia sẻ hình ảnh câu gốc hoạt động hoàn toàn không cần kết nối mạng, được chuyển đổi từ mã nguồn web Faithful (Trung Tín).

## Đặc điểm chính

- **100% không cần mạng**: Đóng gói sẵn toàn bộ **66 sách, 1.189 chương, 31.081 câu Kinh Thánh** vào `assets/db/bible_content.db` kèm chỉ mục tìm kiếm nhanh (có dấu & không dấu) và bộ phân tích trích dẫn (vd: `Giăng 3:16`, `Thi Thiên 23`, `1 Co 13:4`).
- **Tách riêng 2 tệp dữ liệu cục bộ**: `bible_content.db` (chỉ đọc) và `user_data.db` (dữ liệu cá nhân: hồ sơ, chuỗi ngày đọc, đánh dấu màu, câu gốc, ghi chú, bài giảng) giúp cập nhật nội dung Kinh Thánh sau này mà không ảnh hưởng dữ liệu người dùng.
- **Giao diện Sacred Grace đồng nhất**: 3 chế độ màu (**Sáng**, **Giấy ấm**, **Tối**), đóng gói cục bộ bộ chữ `Noto Serif` và `Manrope`, giao diện thoáng gọn với biểu tượng `?` / `i` gộp hướng dẫn thao tác.
- **Chia sẻ câu Kinh Thánh thành hình ảnh**: 5 mẫu nền có sẵn + chọn ảnh từ thư viện máy, 3 khung hình (`1:1`, `4:5`, `9:16`), tự động cân cỡ chữ cho dấu tiếng Việt; luôn bao gồm **Câu gốc**, **Địa chỉ Kinh Thánh**, và **Thời gian chia sẻ** (cùng tùy chọn nhãn `Trung Tín`).
- **4 tab gọn gàng**: Trang chủ • Kinh Thánh • Học Lời Chúa (Câu gốc, Ghi chú, Bài giảng cá nhân, Đánh dấu) • Cá nhân (Hồ sơ cục bộ, Thống kê 7 ngày, Nhắc đọc hằng ngày, Sao lưu & Khôi phục).

## Các lệnh thường dùng

```bash
# Cài đặt gói phụ thuộc
npm install

# Tạo lại tệp dữ liệu Kinh Thánh assets/db/bible_content.db từ ../src/data/bible/*.json
npm run build:db

# Kiểm tra kiểu TypeScript
npm run typecheck

# Kiểm tra quy tắc mã nguồn (ESLint)
npm run lint

# Chạy bộ kiểm thử đơn vị & SQLite ngoại tuyến
npm test

# Khởi chạy máy chủ phát triển Expo
npm start
```

## Chạy thử trên thiết bị thật

Ứng dụng sử dụng các mô-đun gốc của Expo (`expo-sqlite`, `expo-sharing`, `expo-media-library`, `expo-notifications`, `react-native-view-shot`), khuyến nghị tạo bản phát triển (development build):

```bash
npx expo run:android
# hoặc
npx expo run:ios
```

## Build file `.ipa` chưa ký (Sideload Testing trên iOS)

Dự án đã tích hợp sẵn workflow GitHub Actions tại [`.github/workflows/ios-unsigned-ipa.yml`](../.github/workflows/ios-unsigned-ipa.yml):

1. Tự động chạy khi push thay đổi trong `mobile/` lên nhánh `master`/`main`, hoặc bấm chạy thủ công tại tab **Actions → Build iOS Unsigned IPA (Sideload Testing) → Run workflow**.
2. Quy trình tự động: cài gói phụ thuộc → tạo lại `bible_content.db` → chạy `typecheck`, `lint`, `test` → `expo prebuild --platform ios` → `pod install` → biên dịch `xcodebuild archive` không cần chứng chỉ Apple Developer → kiểm tra tồn tại `main.jsbundle` & `bible_content.db` → đóng gói `Payload/TrungTin.app` thành file `.ipa`.
3. Tải file `.ipa` trong mục **Artifacts** (hoặc bật tùy chọn tạo bản nháp Pre-release khi chạy thủ công) rồi cài thử lên iPhone/iPad bằng **Sideloadly**, **AltStore**, **SideStore** hoặc **TrollStore**.
