import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Ban,
  BookOpen,
  Database,
  FileText,
  Gift,
  HeartHandshake,
  Lock,
  Scale,
  Server,
} from "lucide-react";
import { PolicyLayout } from "@/components/policies/PolicyLayout";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Chính Sách & Cam Kết Phi Thương Mại",
  description:
    "Tuyên ngôn và chính sách phi thương mại của Faithful — Trung Tín: ứng dụng Kinh Thánh và tĩnh nguyện 100% miễn phí trọn đời, không quảng cáo, không thu phí, không kinh doanh dữ liệu người dùng.",
  alternates: {
    canonical: "/policies",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/policies`,
    siteName: SITE_NAME,
    title: "Chính Sách & Cam Kết Phi Thương Mại | Faithful — Trung Tín",
    description:
      "Khẳng định mục đích phi thương mại, miễn phí trọn đời, không quảng cáo và minh bạch hoàn toàn của dự án Faithful — Trung Tín.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Chính Sách & Cam Kết Phi Thương Mại | Faithful — Trung Tín",
    description:
      "Dự án Cơ Đốc phi thương mại: miễn phí trọn đời, không quảng cáo, không bán dữ liệu.",
  },
};

const NON_COMMERCIAL_PILLARS = [
  {
    icon: Gift,
    title: "1. Miễn phí trọn đời — Không khóa tính năng",
    description:
      "Mọi tính năng đọc Kinh Thánh 66 sách offline, tra cứu FTS5, đánh dấu màu, nhật ký hành trình, lịch nhiệt năm, lưu bài giảng dạng blog và chia sẻ câu gốc đều miễn phí hoàn toàn. Dự án không bán ứng dụng, không bán gói VIP/Premium và không đặt paywall.",
  },
  {
    icon: Ban,
    title: "2. Không quảng cáo & Không tiếp thị liên kết",
    description:
      "Thì giờ tĩnh nguyện và đọc Lời Chúa cần sự bình an trọn vẹn. Faithful — Trung Tín tuyệt đối không chèn banner quảng cáo, pop-up, quảng cáo xen kẽ hay liên kết tiếp thị thương mại ở bất kỳ màn hình nào.",
  },
  {
    icon: Database,
    title: "3. Không thu thập & Không kinh doanh dữ liệu",
    description:
      "Chúng tôi không bán, cho thuê hay chia sẻ thông tin cá nhân, ghi chú thuộc linh hoặc thói quen đọc Kinh Thánh của bạn cho bất kỳ bên thứ ba, mạng quảng cáo hay tổ chức thương mại nào.",
  },
  {
    icon: Server,
    title: "4. Minh bạch về chi phí vận hành hạ tầng",
    description:
      "Dự án được xây dựng và duy trì với tinh thần phục vụ cộng đồng. Nếu có sự chung tay tự nguyện từ anh chị em để hỗ trợ chi phí duy trì tên miền hoặc máy chủ web, điều đó hoàn toàn không bắt buộc và không mang lại bất kỳ đặc quyền, huy hiệu trả phí hay tính năng riêng nào.",
  },
];

export default function PoliciesPage() {
  return (
    <PolicyLayout
      activeTab="policies"
      eyebrow="Tuyên Ngôn & Chính Sách Phi Thương Mại"
      title="Cam kết 100% phi thương mại vì cộng đồng đức tin"
      lead="Faithful — Trung Tín được khởi xướng và phát triển với một mục đích duy nhất: tạo ra một không gian đọc Kinh Thánh và tĩnh nguyện gọn nhẹ, riêng tư, bền bỉ cho từng tín hữu và Hội Thánh — hoàn toàn phi lợi nhuận."
      quickSummary={[
        "Miễn phí 100% trọn đời — không bán ứng dụng, không mở khóa tính năng trả phí.",
        "Tuyệt đối không quảng cáo, không theo dõi hành vi thương mại, không kinh doanh dữ liệu.",
        "Ứng dụng di động chạy 100% offline trên thiết bị cá nhân, không bắt buộc đăng ký tài khoản.",
        "Mọi sự hỗ trợ tự nguyện (nếu có) chỉ phục vụ chi phí hạ tầng, hoàn toàn không bắt buộc và không gắn với đặc quyền.",
      ]}
    >
      {/* Scripture Foundation */}
      <section className="rounded-3xl border border-[#a8812f]/35 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#7d5912]">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>Tinh Thần Phục Vụ</span>
        </div>

        <blockquote className="mt-4 border-l-[3px] border-[#a8812f] pl-4 font-headline text-xl italic leading-9 text-[#00003c] sm:text-2xl sm:leading-10">
          “Hãy chữa lành kẻ đau, khiến sống kẻ chết, làm sạch kẻ phung, và trừ
          các quỉ. Các ngươi đã được lãnh không thì hãy cho không.”
        </blockquote>
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#7d5912]">
          — Ma-thi-ơ 10:8 (Kinh Thánh Tiếng Việt Bản Truyền Thống 1925)
        </p>

        <p className="mt-5 text-sm leading-7 text-[#464653] sm:text-base">
          Chúng tôi tin rằng công cụ giúp mỗi người đến gần Lời Đức Chúa Trời
          không nên bị che lấp bởi quảng cáo, thuật toán giữ chân hay rào cản
          thu phí. <strong>Faithful — Trung Tín</strong> tồn tại như một dự án
          cộng đồng phi thương mại, minh bạch mã nguồn trên GitHub để bất kỳ ai
          cũng có thể kiểm chứng và yên tâm sử dụng lâu dài.
        </p>
      </section>

      {/* 4 Core Non-Commercial Commitments */}
      <section aria-labelledby="commitments-heading">
        <div className="mb-4 flex items-center gap-2.5">
          <HeartHandshake className="h-5 w-5 text-[#7d5912]" />
          <h2
            id="commitments-heading"
            className="font-headline text-2xl font-bold text-[#00003c]"
          >
            Bốn nguyên tắc phi thương mại không thỏa hiệp
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {NON_COMMERCIAL_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-headline text-lg font-bold text-[#00003c]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-7 text-[#464653]">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Funding & Donation Clarity */}
      <section className="rounded-3xl border border-[#c6c5d5]/65 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <Scale className="h-5 w-5 text-[#7d5912]" />
          <h2 className="font-headline text-xl font-bold text-[#00003c] sm:text-2xl">
            Chính sách về sự đóng góp tự nguyện &amp; tính độc lập
          </h2>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-7 text-[#464653]">
          <p>
            <strong>Faithful — Trung Tín</strong> là dự án cá nhân và cộng đồng
            độc lập, không đại diện thương mại cho bất kỳ doanh nghiệp hay tổ
            chức kinh doanh nào. Bản cài đặt di động (.ipa) chạy hoàn toàn
            offline mà không đòi hỏi chi phí sử dụng.
          </p>
          <p>
            Trang thông tin hỗ trợ duy trì máy chủ / tên miền (nếu được truy cập
            trực tiếp trong phiên bản web) chỉ mang tính{" "}
            <strong className="text-[#00003c]">tự nguyện thuần túy</strong>,
            không được lập chỉ mục quảng bá trên công cụ tìm kiếm, không gây áp
            lực quyên góp và không ảnh hưởng tới quyền sử dụng ứng dụng của bất
            kỳ người dùng nào.
          </p>
          <p>
            Mọi hành vi đóng gói lại tệp cài đặt <code>.ipa</code>, gắn quảng
            cáo hoặc rao bán ứng dụng <strong>Faithful — Trung Tín</strong> để
            thu lợi đều trái với mục đích phi thương mại của dự án.
          </p>
        </div>
      </section>

      {/* Cross-links to Privacy & Terms */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/privacy"
          className="group flex flex-col justify-between rounded-2xl border border-[#c6c5d5]/70 bg-white p-6 transition-all hover:border-[#a8812f]/60 hover:shadow-sm"
        >
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
              <Lock className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-headline text-lg font-bold text-[#00003c]">
              Chính sách Quyền riêng tư
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#464653]">
              Tìm hiểu rõ dữ liệu lưu cục bộ 100% offline trên iPhone, quyền thư
              viện ảnh/thông báo và cơ chế bảo vệ dữ liệu trên bản Web.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#7d5912] group-hover:text-[#00003c]">
            <span>Đọc chi tiết Quyền riêng tư</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/terms"
          className="group flex flex-col justify-between rounded-2xl border border-[#c6c5d5]/70 bg-white p-6 transition-all hover:border-[#a8812f]/60 hover:shadow-sm"
        >
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5dc] text-[#7d5912]">
              <FileText className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-headline text-lg font-bold text-[#00003c]">
              Điều khoản Sử dụng &amp; Bản quyền
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#464653]">
              Phạm vi sử dụng cho cá nhân/Hội Thánh, nguồn Kinh Thánh 1925 và
              quy trình tiếp nhận phản hồi bản quyền minh bạch.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#7d5912] group-hover:text-[#00003c]">
            <span>Đọc Điều khoản &amp; Bản quyền</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>
    </PolicyLayout>
  );
}
