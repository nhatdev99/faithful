import type { Metadata } from "next";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Copyright,
  Scale,
  Smartphone,
} from "lucide-react";
import { PolicyLayout } from "@/components/policies/PolicyLayout";
import {
  CONTACT_EMAIL,
  GITHUB_ISSUES_URL,
  GITHUB_RELEASES_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Điều Khoản Sử Dụng & Bản Quyền",
  description:
    "Điều khoản sử dụng phi thương mại, thông tin bản quyền Kinh Thánh Tiếng Việt Truyền Thống 1925, Thánh Ca và lưu ý về bản cài đặt .ipa Pre-release của Faithful — Trung Tín.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/terms`,
    siteName: SITE_NAME,
    title: "Điều Khoản Sử Dụng & Bản Quyền | Faithful — Trung Tín",
    description:
      "Quy định sử dụng phi thương mại cho cá nhân, nhóm nhỏ, Hội Thánh và cam kết tôn trọng bản quyền nội dung của Faithful — Trung Tín.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Điều Khoản Sử Dụng & Bản Quyền | Faithful — Trung Tín",
    description:
      "Sử dụng phi thương mại cho cộng đồng Cơ Đốc và tôn trọng tuyệt đối bản quyền học liệu.",
  },
};

export default function TermsPage() {
  return (
    <PolicyLayout
      activeTab="terms"
      eyebrow="Điều Khoản Sử Dụng & Bản Quyền"
      title="Sử dụng phi thương mại & Tôn trọng bản quyền nội dung"
      lead="Khi sử dụng website và ứng dụng di động Faithful — Trung Tín, bạn đồng hành cùng chúng tôi trong việc giữ gìn một môi trường học Lời Chúa miễn phí, tôn trọng quyền tác giả và không lợi dụng vì mục đích thương mại."
      quickSummary={[
        "Khuyến khích sử dụng miễn phí cho đời sống cá nhân, gia đình, nhóm nhỏ và Hội Thánh.",
        "Nghiêm cấm mua bán, cho thuê, chèn quảng cáo hoặc phát hành lại ứng dụng vì mục đích thu lợi.",
        "Kinh Thánh Tiếng Việt Bản Truyền Thống 1925 được cung cấp phục vụ học Lời Chúa phi lợi nhuận; mọi phản hồi bản quyền được xử lý trong 48 giờ.",
        "Bản .ipa Pre-release cần được sao lưu JSON định kỳ để bảo vệ ghi chú cá nhân khi nâng cấp.",
      ]}
    >
      {/* Section 1: Non-Commercial Scope */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Scale className="h-5 w-5" />
          </span>
          <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
            1. Phạm vi sử dụng phi thương mại
          </h2>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#a8812f]/30 bg-[#f6f6ea] p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7d5912]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Được khuyến khích</span>
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#1b1d0e]">
              <li>
                • Sử dụng miễn phí cho tĩnh nguyện cá nhân, gia đình, nhóm tế
                bào và sinh hoạt Hội Thánh.
              </li>
              <li>
                • Chia sẻ liên kết trang chủ, hướng dẫn cài đặt và ảnh câu Kinh
                Thánh để khích lệ cộng đồng.
              </li>
              <li>
                • Tham khảo mã nguồn, báo lỗi hoặc đóng góp cải tiến kỹ thuật
                trên GitHub.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#c6c5d5]/70 bg-white p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00003c]">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#7d5912]" />
              <span>Không được phép</span>
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#464653]">
              <li>
                • Bán lại, thu phí tải tệp cài đặt <code>.ipa</code> hoặc khai
                thác thương mại dưới tên <strong>Faithful — Trung Tín</strong>.
              </li>
              <li>
                • Chỉnh sửa tệp cài đặt để chèn mã độc, quảng cáo hoặc công cụ
                theo dõi người dùng.
              </li>
              <li>
                • Mạo danh dự án để kêu gọi quyên góp hoặc thực hiện giao dịch
                tài chính trái phép.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 2: Scripture & Content Copyright */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Copyright className="h-5 w-5" />
          </span>
          <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
            2. Bản quyền Kinh Thánh, Thánh Ca &amp; Học liệu
          </h2>
        </div>

        <div className="mt-4 space-y-3.5 text-sm leading-7 text-[#464653]">
          <p>
            <strong className="text-[#00003c]">
              Văn bản Kinh Thánh Tiếng Việt:
            </strong>{" "}
            Ứng dụng sử dụng văn bản{" "}
            <strong className="text-[#00003c]">
              Kinh Thánh Tiếng Việt Bản Truyền Thống (1925)
            </strong>{" "}
            trọn bộ 66 sách (1.189 chương) cho mục đích đọc, tra cứu và học Lời
            Chúa hoàn toàn phi thương mại.
          </p>
          <p>
            <strong className="text-[#00003c]">
              Nội dung người dùng tự lưu (Ghi chú, Bài giảng, Ảnh bìa):
            </strong>{" "}
            Toàn bộ bài giảng, ghi chú và hình ảnh bạn lưu cục bộ trong ứng dụng
            thuộc quyền quản lý và trách nhiệm sử dụng của chính bạn. Xin hãy
            tôn trọng quyền tác giả của mục sư, diễn giả hoặc tác giả hình ảnh
            khi chia sẻ ra công khai.
          </p>
          <div className="rounded-2xl border border-[#a8812f]/30 bg-[#f6f6ea] p-4 text-sm leading-6 text-[#1b1d0e]">
            <p className="flex items-center gap-2 font-bold text-[#00003c]">
              <BookOpen className="h-4 w-4 shrink-0 text-[#7d5912]" />
              <span>Quy trình tiếp nhận &amp; gỡ bỏ bản quyền (48 giờ)</span>
            </p>
            <p className="mt-1.5 text-xs leading-6 text-[#464653]">
              Chúng tôi luôn tôn trọng quyền sở hữu trí tuệ. Nếu bạn là chủ sở
              hữu bản quyền hợp pháp của bất kỳ văn bản Kinh Thánh, lời Thánh Ca
              hoặc tư liệu nào xuất hiện trên nền tảng và mong muốn điều chỉnh
              ghi nguồn hoặc gỡ bỏ, xin gửi thông báo kèm chi tiết về email{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-bold text-[#00003c] underline decoration-[#a8812f] underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>{" "}
              hoặc mở yêu cầu tại{" "}
              <a
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#00003c] underline decoration-[#a8812f] underline-offset-4"
              >
                GitHub Issues
              </a>
              . Chúng tôi cam kết xác minh và xử lý nhanh chóng trong vòng 48
              giờ.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Pre-release IPA & Disclaimer */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
            <Smartphone className="h-5 w-5" />
          </span>
          <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
            3. Bản phát hành sớm (.ipa Pre-release) &amp; Lưu ý bảo toàn dữ liệu
          </h2>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-7 text-[#464653]">
          <p>
            Bản cài đặt iOS hiện tại được phát hành chính thức duy nhất tại{" "}
            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#00003c] underline decoration-[#a8812f] underline-offset-4"
            >
              GitHub Pre-releases của dự án Faithful
            </a>{" "}
            dưới dạng tệp <code>.ipa</code> chưa ký (unsigned) để người dùng tự
            cài qua Sideloadly, SideStore, AltStore hoặc TrollStore. Xin không
            tải tệp cài đặt từ các trang bên thứ ba không rõ nguồn gốc.
          </p>
          <p>
            Ứng dụng được cung cấp theo nguyên trạng (“as-is”) trên tinh thần
            phục vụ miễn phí. Vì toàn bộ dữ liệu di động nằm cục bộ trên điện
            thoại, người dùng nên chủ động sử dụng tính năng{" "}
            <strong className="text-[#00003c]">
              Sao lưu &amp; Khôi phục (JSON)
            </strong>{" "}
            định kỳ — đặc biệt trước khi nâng cấp phiên bản mới, đổi thiết bị
            hoặc cài đặt lại chứng chỉ sideload.
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
}
