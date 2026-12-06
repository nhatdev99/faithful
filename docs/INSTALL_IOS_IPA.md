# Hướng Dẫn Cài Đặt Faithful — Trung Tín (iOS Unsigned `.ipa`)

Tài liệu này hướng dẫn từng bước cách tải và cài đặt ứng dụng **Trung Tín (Faithful)** lên iPhone / iPad từ tệp **`.ipa` chưa ký (unsigned)** trong giai đoạn phát hành sớm (**Pre-release**) trước khi đưa lên App Store.

| Thông tin gói cài đặt | Chi tiết |
| :--- | :--- |
| **Tên ứng dụng** | Trung Tín (Faithful) |
| **Bundle Identifier** | `com.faithful.trungtin` |
| **Định dạng phát hành** | `.ipa` chưa ký (Unsigned Release Build — đã nhúng sẵn `bible_content.db` 66 sách offline & toàn bộ phông chữ) |
| **Tương thích** | iPhone & iPad chạy iOS / iPadOS 15.1 đến iOS 26 |
| **Nguồn tải chính thức** | [GitHub Releases (Pre-release)](https://github.com/nhatdev99/faithful/releases) |

---

## Bước 1: Tải tệp `.ipa` mới nhất từ GitHub Pre-release

1. Truy cập trang **[Releases của dự án Faithful](https://github.com/nhatdev99/faithful/releases)**.
2. Chọn bản **Pre-release** mới nhất ở đầu danh sách (ví dụ: `Trung Tín iOS Sideload v1.0.0 (Build ...)`).
3. Trong mục **Assets**, bấm tải trực tiếp tệp có tên dạng:
   ```text
   TrungTin-v1.0.0-build*-Release-unsigned.ipa
   ```
   > **Mẹo:** Tải từ **Releases** (GitHub CDN) nhanh hơn nhiều so với Actions Artifacts và bạn nhận thẳng tệp `.ipa` không cần giải nén.
4. *(Tùy chọn)* Bạn có thể đối chiếu mã **SHA-256** ghi trong phần ghi chú phát hành để xác minh tệp tải về nguyên vẹn.

---

## Bước 2: Chọn 1 trong 4 cách cài đặt lên iPhone / iPad

Vì tệp `.ipa` hiện tại là **unsigned** (chưa gắn chứng chỉ App Store), bạn cần dùng một công cụ sideload để tự ký tệp bằng chính Apple ID của mình và cài lên máy.

### Cách 1: Sideloadly (Windows & macOS — Nhanh và dễ nhất cho người mới)
- **Phù hợp với:** Người mới sideload lần đầu, có máy tính Windows hoặc macOS.
- **Gia hạn:** Mỗi 7 ngày cắm cáp (hoặc cùng Wi-Fi) để cài lại nếu dùng Apple ID miễn phí.

**Các bước thực hiện:**
1. Tải và cài **Sideloadly** từ trang chủ `sideloadly.io`.
   - *Nếu dùng Windows:* cài thêm **iTunes** và **iCloud** bản tải trực tiếp từ website Apple (không dùng bản Microsoft Store).
2. Kết nối iPhone với máy tính qua cáp USB → bấm **Tin cậy máy tính này (Trust This Computer)** trên iPhone và nhập mật mã.
3. Mở **Sideloadly**, kiểm tra tên iPhone đã hiện ở mục **iDevice**.
4. Kéo thả tệp `TrungTin-*-unsigned.ipa` vào khung **IPA**.
5. Nhập **Apple ID** của bạn (khuyên dùng Apple ID phụ nếu muốn tách biệt, ứng dụng chỉ dùng tài khoản này để xin chứng chỉ phát triển cá nhân từ Apple).
6. Bấm **Start**, nhập mật khẩu Apple ID và mã xác thực 2 yếu tố (2FA) nếu được yêu cầu. Đợi thanh tiến trình báo **Done** — biểu tượng **Trung Tín** sẽ xuất hiện trên màn hình chính iPhone.

---

### Cách 2: SideStore (Khuyên dùng lâu dài — Gia hạn không dây ngay trên iPhone)
- **Phù hợp với:** Người dùng muốn dùng lâu dài mà không phải cắm máy tính mỗi 7 ngày.
- **Gia hạn:** Chỉ cần bật Wi-Fi + VPN cục bộ (StosVPN / WireGuard) và bấm **Refresh** ngay trên iPhone.

**Các bước thực hiện:**
1. Thực hiện cài **SideStore** lên iPhone một lần duy nhất theo hướng dẫn chính thức tại `sidestore.io` (tạo tệp pairing và cài đặt qua AltServer / JitterbugPair).
2. Dùng Safari trên iPhone mở trang **GitHub Releases** và tải trực tiếp tệp `TrungTin-*-unsigned.ipa` về thư mục **Tệp (Files)**.
3. Mở **SideStore** trên iPhone (đảm bảo đã bật kết nối VPN cục bộ theo hướng dẫn của SideStore).
4. Vào tab **My Apps** → chạm nút **`+`** ở góc trên bên trái → chọn tệp `TrungTin-*-unsigned.ipa`.
5. Đợi SideStore ký và cài xong. Hằng tuần (trước khi hết 7 ngày), mở SideStore và bấm **Refresh All** để gia hạn trong vài giây mà không cần máy tính.

---

### Cách 3: AltStore (Windows & macOS + iPhone)
- **Phù hợp với:** Người đã quen dùng AltStore / AltServer trên máy tính cá nhân.

**Các bước thực hiện:**
1. Cài **AltServer** trên máy tính và cài **AltStore** lên iPhone theo hướng dẫn tại `altstore.io`.
2. Tải tệp `TrungTin-*-unsigned.ipa` về iPhone.
3. Đảm bảo máy tính đang bật **AltServer** và chung mạng Wi-Fi (hoặc cắm cáp USB) với iPhone.
4. Mở **AltStore** trên iPhone → tab **My Apps** → chạm dấu **`+`** → chọn tệp `.ipa` vừa tải.

---

### Cách 4: TrollStore (Cài vĩnh viễn — Không hết hạn 7 ngày)
- **Phù hợp với:** Thiết bị chạy phiên bản iOS nằm trong danh sách hỗ trợ TrollStore (iOS 14.0 – 16.6.1, iOS 16.7 RC và iOS 17.0 trên thiết bị tương thích).

**Các bước thực hiện:**
1. Tải tệp `TrungTin-*-unsigned.ipa` trực tiếp trên iPhone.
2. Mở tệp `.ipa` trong ứng dụng **Tệp (Files)** → chạm nút **Chia sẻ** → chọn **TrollStore** → bấm **Install**.
3. Ứng dụng sẽ được ký vĩnh viễn trên thiết bị, không cần gia hạn sau 7 ngày và không bị giới hạn số lượng ứng dụng.

---

## Bước 3: Bật Chế độ Nhà phát triển & Tin cậy chứng chỉ (iOS 16 – iOS 26)

Sau khi biểu tượng **Trung Tín** xuất hiện trên iPhone (với Sideloadly, SideStore hoặc AltStore), hãy thực hiện 2 thao tác cấp quyền sau trước khi mở ứng dụng lần đầu:

### 3.1. Tin cậy chứng chỉ nhà phát triển
1. Mở **Cài đặt (Settings)** → **Cài đặt chung (General)**.
2. Chọn **Quản lý VPN & Thiết bị (VPN & Device Management)**.
3. Dưới mục *Ứng dụng Nhà phát triển*, chạm vào địa chỉ **Apple ID** bạn vừa dùng để cài đặt.
4. Bấm **Tin cậy “[Apple ID]”** → xác nhận **Tin cậy (Trust)**.

### 3.2. Bật Chế độ Nhà phát triển (Developer Mode)
1. Mở **Cài đặt (Settings)** → **Quyền riêng tư & Bảo mật (Privacy & Security)**.
2. Kéo xuống cuối trang, chọn **Chế độ Nhà phát triển (Developer Mode)**.
3. Gạt bật công tắc → bấm **Khởi động lại (Restart)** → sau khi iPhone bật lại, nhập mật mã và xác nhận **Bật (Turn On)**.

> **Lưu ý:** Nếu bạn chưa thấy mục *Chế độ Nhà phát triển* trong Cài đặt, điều đó là hoàn toàn bình thường — Apple chỉ hiển thị mục này **sau khi bạn đã cài xong tệp `.ipa`** ở Bước 2.

---

## Bước 4: Bảo toàn dữ liệu khi cập nhật bản mới

Vì **Trung Tín** lưu 100% dữ liệu thuộc linh cá nhân cục bộ trên máy (Câu gốc, Đánh dấu màu, Ghi chú, Bài giảng, Chuỗi ngày đọc, Nhật ký tâm trạng & Khiên Ân Điển):

1. **Sao lưu trước khi nâng cấp:** Mở ứng dụng → tab **Cá nhân** → **Sao lưu & Khôi phục** → bấm **Lưu bản sao** để lưu tệp `.json` vào **Tệp (Files) / iCloud Drive**.
2. **Khi cập nhật bản `.ipa` mới:**
   - Nếu bạn cài đè bằng **cùng công cụ sideload và cùng Apple ID**, dữ liệu cũ sẽ tự động được giữ nguyên và nâng cấp schema SQLite an toàn.
   - Nếu bạn đổi Apple ID hoặc xóa cài lại mới hoàn toàn, chỉ cần mở **Cá nhân → Sao lưu & Khôi phục → Khôi phục từ tệp** và chọn tệp `.json` đã cất giữ (hỗ trợ đầy đủ bản sao lưu `v1`, `v2` và `v3`).

---

## Khắc phục các lỗi thường gặp (FAQ)

| Tình huống | Nguyên nhân & Cách khắc phục |
| :--- | :--- |
| **Báo “Không thể xác minh ứng dụng” / “Nhà phát triển không được tin cậy”** | Chưa tin cậy chứng chỉ hoặc chứng chỉ 7 ngày đã hết hạn. Vào *Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị* để bấm Tin cậy; nếu đã quá 7 ngày, hãy bấm **Refresh** (SideStore/AltStore) hoặc cài đè lại bằng **Sideloadly**. |
| **Báo “Yêu cầu Chế độ Nhà phát triển” (Developer Mode Required)** | Thực hiện lại **Bước 3.2** để bật Chế độ Nhà phát triển và khởi động lại iPhone. |
| **Lỗi “Maximum number of apps for free development profiles”** | Apple ID miễn phí chỉ cho phép tối đa **3 ứng dụng** sideload chạy cùng lúc (đã tính cả AltStore/SideStore). Hãy tắt (Deactivate) bớt 1 ứng dụng không dùng hoặc dùng thêm Apple ID phụ cho Sideloadly. |
| **Lỗi “Guru Meditation / Anisette” trên Sideloadly / AltServer** | Đảm bảo trên Windows đã cài iTunes & iCloud bản tải từ Apple (không phải Microsoft Store), đăng nhập sẵn iCloud và kiểm tra đồng hồ hệ thống đúng múi giờ. |
| **Ứng dụng tự văng ngay khi mở sau 7 ngày** | Chứng chỉ ký bằng Apple ID thường hết hạn sau đúng 7 ngày. **Tuyệt đối không xóa app**; chỉ cần bấm Refresh trong SideStore/AltStore hoặc cài đè lại `.ipa` bằng Sideloadly để mở lại bình thường mà vẫn giữ nguyên toàn bộ dữ liệu. |
