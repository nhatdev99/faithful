import type { Metadata } from "next";
import {
  Bell,
  Cloud,
  FolderArchive,
  Image as ImageIcon,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import { PolicyLayout } from "@/components/policies/PolicyLayout";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Chính Sách Quyền Riêng Tư",
  description:
    "Chính sách quyền riêng tư của Faithful — Trung Tín: ứng dụng di động hoạt động 100% offline trên thiết bị, không thu thập dữ liệu cá nhân, không theo dõi quảng cáo.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/privacy`,
    siteName: SITE_NAME,
    title: "Chính Sách Quyền Riêng Tư | Faithful — Trung Tín",
    description:
      "Dữ liệu thuộc linh của bạn hoàn toàn thuộc về bạn: lưu cục bộ 100% offline trên điện thoại, không bán dữ liệu, không quảng cáo.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Chính Sách Quyền Riêng Tư | Faithful — Trung Tín",
    description:
      "100% offline trên thiết bị cá nhân, không yêu cầu tài khoản, không theo dõi quảng cáo.",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      activeTab="privacy"
      eyebrow="Chính Sách Quyền Riêng Tư"
      title="Dữ liệu thuộc linh của bạn hoàn toàn thuộc về bạn"
      lead="Chúng tôi xây dựng Faithful — Trung Tín theo nguyên tắc tối thiểu hóa dữ liệu (Privacy by Design). Nhật ký cảm tạ, lời cầu nguyện, câu Kinh Thánh đánh dấu và bài giảng đã lưu là những kỷ niệm riêng tư giữa bạn với Chúa."
      quickSummary={[
        "Ứng dụng di động (iOS / Android) hoạt động 100% offline — toàn bộ dữ liệu nằm trong bộ nhớ cục bộ SQLite ngay trên điện thoại của bạn.",
        "Không bắt buộc tạo tài khoản, không gửi ghi chú hay lịch sử đọc Kinh Thánh về máy chủ bên ngoài.",
        "Không nhúng SDK quảng cáo, không gắn pixel theo dõi thương mại, không bán hay chia sẻ dữ liệu cho bên thứ ba.",
        "Trên phiên bản Web (tùy chọn), bạn có toàn quyền yêu cầu chỉnh sửa hoặc xóa vĩnh viễn tài khoản bất cứ lúc nào.",
      ]}
    >
      {/* Section 1: Mobile Offline App */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
              1. Ứng dụng di động (iOS / Android) — 100% Offline
            </h2>
            <p className="text-xs font-semibold text-[#7d5912]">
              Không đồng bộ ngầm · Không yêu cầu đăng nhập
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm leading-7 text-[#464653]">
          <p>
            Khi bạn cài đặt và sử dụng ứng dụng di động{" "}
            <strong className="text-[#00003c]">Faithful — Trung Tín</strong>,
            mọi dữ liệu cá nhân bạn tạo ra đều được lưu trực tiếp trong cơ sở dữ
            liệu SQLite cục bộ ngay trên thiết bị của bạn, bao gồm:
          </p>
          <ul className="space-y-2 pl-1">
            {[
              "Lịch sử các chương Kinh Thánh đã đọc, chuỗi ngày trung tín và Khiên Ân Điển.",
              "Các câu Kinh Thánh đánh dấu màu, ghi chú cá nhân và thẻ check-in “Hôm nay với Chúa”.",
              "Nội dung bài giảng đã lưu (bao gồm văn bản định dạng, câu trích dẫn và ảnh bìa cục bộ).",
              "Tùy chọn giao diện đọc (cỡ chữ, chế độ nền, hiệu ứng mùa lễ, lịch nhắc nhở).",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a8812f]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            Ứng dụng di động <strong>không</strong> tải những dữ liệu này lên
            máy chủ của chúng tôi và <strong>không</strong> sử dụng công cụ phân
            tích hành vi hay nhận dạng quảng cáo (IDFA / AAID).
          </p>
        </div>
      </section>

      {/* Section 2: Device Permissions */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
          2. Quyền truy cập thiết bị (chỉ kích hoạt khi bạn chủ động dùng)
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#c6c5d5]/55 bg-[#f6f6ea] p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#7d5912] shadow-2xs">
              <ImageIcon className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 font-headline text-base font-bold text-[#00003c]">
              Thư viện ảnh
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-[#464653]">
              Chỉ dùng khi bạn chủ động chọn ảnh nền để tạo thiệp chia sẻ câu
              Kinh Thánh, lưu ảnh thiệp về máy hoặc chọn ảnh bìa cho bài giảng.
              Ảnh được xử lý 100% ngay trên máy bạn.
            </p>
          </div>

          <div className="rounded-2xl border border-[#c6c5d5]/55 bg-[#f6f6ea] p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#7d5912] shadow-2xs">
              <Bell className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 font-headline text-base font-bold text-[#00003c]">
              Thông báo cục bộ
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-[#464653]">
              Chỉ dùng khi bạn chủ động bật lịch nhắc đọc Lời Chúa sáng/tối.
              Thông báo được hẹn giờ cục bộ trên iPhone, không cần push server
              hay thu thập token thiết bị.
            </p>
          </div>

          <div className="rounded-2xl border border-[#c6c5d5]/55 bg-[#f6f6ea] p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#7d5912] shadow-2xs">
              <FolderArchive className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 font-headline text-base font-bold text-[#00003c]">
              Tệp sao lưu JSON
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-[#464653]">
              Khi bạn bấm “Sao lưu &amp; Khôi phục”, ứng dụng xuất tệp JSON để
              bạn tự lưu vào Tệp (Files) hoặc iCloud Drive cá nhân. Bạn hoàn
              toàn kiểm soát tệp sao lưu này.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Optional Web Version */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Cloud className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
              3. Phiên bản Web (tùy chọn)
            </h2>
            <p className="text-xs font-semibold text-[#7d5912]">
              Đọc Kinh Thánh không cần đăng nhập · Không cookie quảng cáo
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm leading-7 text-[#464653]">
          <p>
            Bạn có thể xem trang giới thiệu, hướng dẫn cài đặt và đọc Kinh Thánh
            trên website mà không cần tạo tài khoản. Website chỉ sử dụng cookie
            kỹ thuật thiết yếu nếu bạn chủ động đăng nhập để đồng bộ ghi chú
            trên phiên bản web (lưu trữ qua hạ tầng xác thực và cơ sở dữ liệu
            được bảo mật bằng phân quyền từng dòng).
          </p>
          <p>
            Website <strong>không</strong> sử dụng Facebook Pixel, Google Ads
            Remarketing hay bất kỳ công cụ theo dõi thương mại xuyên trang nào.
            Nhật ký truy cập cơ bản của máy chủ (nếu có) chỉ dùng để đảm bảo
            tính ổn định kỹ thuật và chống tấn công từ chối dịch vụ.
          </p>
        </div>
      </section>

      {/* Section 4: Data Control & Deletion */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Trash2 className="h-5 w-5" />
          </span>
          <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
            4. Quyền kiểm soát &amp; Xóa dữ liệu
          </h2>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-7 text-[#464653]">
          <p>
            <strong>Trên ứng dụng di động:</strong> bạn có thể xuất dữ liệu bất
            cứ lúc nào bằng tính năng sao lưu JSON, hoặc xóa toàn bộ dữ liệu
            ngay lập tức bằng cách xóa ứng dụng khỏi thiết bị.
          </p>
          <p>
            <strong>Trên phiên bản Web:</strong> nếu bạn đã tạo tài khoản và
            muốn xóa vĩnh viễn toàn bộ tài khoản cùng dữ liệu liên quan, vui
            lòng gửi email tới{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold text-[#00003c] underline decoration-[#a8812f] underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            từ địa chỉ email đã đăng ký. Yêu cầu sẽ được xử lý hoàn tất trong
            vòng 48 giờ.
          </p>
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#f5f5dc]/75 p-4 text-xs leading-6 text-[#1b1d0e]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7d5912]" />
            <span>
              Mọi thay đổi đáng kể đối với Chính sách Quyền riêng tư sẽ luôn giữ
              vững cam kết phi thương mại, công khai ngày cập nhật ở đầu trang
              và lịch sử thay đổi minh bạch trên GitHub.
            </span>
          </div>
        </div>
      </section>
    </PolicyLayout>
  );
}
