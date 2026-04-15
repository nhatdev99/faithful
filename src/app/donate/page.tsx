"use client";

import { 
  HeartHandshake, 
  LifeBuoy, 
  Mail, 
  MessageCircle, 
  Sparkles, 
  BookOpen, 
  Users, 
  Zap, 
  Heart,
  QrCode,
  Copy,
  Check,
  CreditCard,
  Smartphone
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";

const FEATURES = [
  { 
    icon: BookOpen, 
    title: "Kinh Thánh Đầy Đủ", 
    description: "Đọc, đánh dấu, ghi chú và chia sẻ lời Chúa với cộng đồng" 
  },
  { 
    icon: Users, 
    title: "Cộng Đồng Tích Cực", 
    description: "Trao đổi cầu nguyện, học hỏi và lớn lên cùng nhau trong đức tin" 
  },
  { 
    icon: Zap, 
    title: "Nhanh & Hiệu Quả", 
    description: "Tra cứu câu gốc, lưu tờ đọc, thống kê tiến độ trong ngày" 
  },
  { 
    icon: Heart, 
    title: "Trải Nghiệm Tốt", 
    description: "Nền tảng tối ưu cho mobile và desktop, dễ sử dụng có thiết kế kiêm chừng" 
  },
];

const SUPPORT_CONTACTS = [
  { label: "Email", value: "thanhnhattnn@gmail.com", icon: Mail },
  { label: "Zalo", value: "034 88 77 258", icon: MessageCircle },
  { label: "Phone", value: "034 88 77 258", icon: LifeBuoy },
];

const BANK_INFO = {
  bank: "MB Bank (Ngân hàng Quân đội)",
  accountNumber: "0348877258",
  accountName: "VO THANH NHAT",
  branch: "Hồ Chí Minh",
  qrUrl: "https://img.vietqr.io/image/MB-0348877258-compact2.jpg?amount=0&addInfo=Ung%20ho%20du%20an%20Trung%20Tin&accountName=VO%20THANH%20NHAT"
};

const MOMO_INFO = {
  phone: "034 88 77 258",
  name: "Võ Thanh Nhật"
};

export default function DonatePage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(BANK_INFO.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <section className="px-4 md:px-8 py-12 md:py-20 max-w-6xl mx-auto">
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1">
              <HeartHandshake size={14} className="text-secondary" />
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">Hỗ Trợ Dự Án</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary leading-tight tracking-tight">
              Cùng Chúng Tay Xây Dựng Trung Tín
            </h1>
            
            <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Trung Tín được xây dựng để phục vụ nhu cầu đọc Kinh Thánh, ghi chú, cầu nguyện và kết nối cộng đồng tín hữu. Sự đóng góp của bạn giúp chúng tôi duy trì hệ thống, bổ sung tính năng mới, và cải thiện trải nghiệm cho mọi người.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm transition-all hover:bg-primary/90 shadow-sm">
              Quyên Góp
            </button>
            <button className="px-6 py-3 bg-surface-container-low text-primary rounded-xl font-bold text-sm transition-colors hover:bg-surface-container">
              Liên Hệ Hợp Tác
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary">Tính Năng Nổi Bật</h2>
            <p className="text-on-surface-variant">Khám phá những tính năng để hỗ trợ hành trình tín ngưỡng của bạn</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl space-y-4 transition-all hover:bg-surface-container group">
                  <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Icon size={24} className="text-secondary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-primary">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Donation Methods Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary italic">Hình Thức Quyên Góp</h2>
            <p className="text-on-surface-variant">Mọi đóng góp của bạn đều là nguồn động lực to lớn</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Bank Transfer */}
            <div className="bg-surface-container-lowest border border-outline-variant/10 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col md:flex-row gap-8 items-center md:items-start transition-all hover:shadow-xl hover:shadow-primary/5">
              <div className="relative w-48 h-48 bg-white p-2 rounded-2xl shadow-inner flex-shrink-0">
                <Image 
                  src={BANK_INFO.qrUrl} 
                  alt="VietQR Bank Transfer" 
                  width={200} 
                  height={200}
                  className="rounded-xl"
                />
                <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-lg shadow-lg">
                  <QrCode size={16} />
                </div>
              </div>
              
              <div className="space-y-6 flex-1 w-full">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary">Chuyển Khoản VietQR</h3>
                    <p className="text-xs text-on-surface-variant">Quét mã để chuyển khoản nhanh</p>
                  </div>
                </div>

                <div className="space-y-4 bg-surface-container-low p-4 rounded-2xl">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Ngân hàng</p>
                    <p className="text-sm font-bold text-primary">{BANK_INFO.bank}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Số tài khoản</p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-lg font-headline font-bold text-primary">{BANK_INFO.accountNumber}</p>
                      <button 
                        onClick={handleCopy}
                        className="p-2 hover:bg-surface-container rounded-lg transition-colors text-primary"
                        title="Copy số tài khoản"
                      >
                        {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Chủ tài khoản</p>
                    <p className="text-sm font-bold text-primary">{BANK_INFO.accountName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Momo */}
            <div className="bg-[#A50064]/5 border border-[#A50064]/10 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col md:flex-row gap-8 items-center md:items-start transition-all hover:shadow-xl hover:shadow-[#A50064]/5">
              <div className="w-48 h-48 bg-white rounded-2xl flex items-center justify-center p-6 shadow-inner flex-shrink-0 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[#A50064]/10 to-transparent pointer-events-none" />
                <div className="z-10 flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-[#A50064] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#A50064]/20 group-hover:scale-110 transition-transform">
                    <Smartphone size={32} />
                  </div>
                  <span className="text-[10px] font-bold text-[#A50064] uppercase tracking-tighter">Ví Momo</span>
                </div>
                <div className="absolute bottom-2 right-2 opacity-20">
                  <QrCode size={24} className="text-[#A50064]" />
                </div>
              </div>

              <div className="space-y-6 flex-1 w-full">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#A50064]/10 flex items-center justify-center text-[#A50064]">
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary">Ví Momo</h3>
                    <p className="text-xs text-on-surface-variant">Chuyển tiền qua số điện thoại</p>
                  </div>
                </div>

                <div className="space-y-4 bg-white/50 p-4 rounded-2xl border border-[#A50064]/5">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-[#A50064]/70 tracking-wider">Số điện thoại</p>
                    <p className="text-2xl font-headline font-bold text-primary">{MOMO_INFO.phone}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-[#A50064]/70 tracking-wider">Chủ tài khoản</p>
                    <p className="text-sm font-bold text-primary">{MOMO_INFO.name}</p>
                  </div>

                  <div className="pt-2">
                    <a 
                      href={`https://momo.vn/pay?phone=${MOMO_INFO.phone.replace(/\s/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-2 bg-[#A50064] text-white text-center rounded-xl text-xs font-bold hover:bg-[#80004d] transition-colors shadow-md shadow-[#A50064]/20"
                    >
                      Mở Ứng Dụng Momo
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary">Liên Hệ & Hỗ Trợ</h2>
            <p className="text-on-surface-variant">Bạn có câu hỏi? Chúng tôi sẵn sàng giúp đỡ</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SUPPORT_CONTACTS.map((contact) => {
              const Icon = contact.icon;
              return (
                <div key={contact.label} className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl space-y-4 transition-all hover:bg-surface-container group">
                  <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Icon size={24} className="text-secondary" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs uppercase font-bold text-on-surface-variant tracking-widest">
                      {contact.label}
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {contact.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-surface-container-low p-8 rounded-2xl space-y-4">
            <p className="text-sm text-on-surface-variant leading-relaxed">
              <span className="font-bold text-primary">Liên hệ trực tiếp:</span> Bạn có thể liên hệ để nhận thông tin tài khoản quyên góp, hỗ trợ kỹ thuật hoặc thảo luận về cơ hội hợp tác phát triển dự án.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto py-12">
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-8 md:p-12 rounded-2xl space-y-6 text-center">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary">
              Bắt Đầu Hành Động Ngay Hôm Nay
            </h2>
            <p className="text-lg text-on-surface-variant max-w-2xl mx-auto">
              Mỗi đóng góp, dù lớn hay nhỏ, đều tạo nên sự khác biệt. Giúp chúng tôi mang lời Chúa đến gần hơn với mọi người.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button className="px-8 py-3 bg-primary text-white rounded-xl font-bold text-sm transition-all hover:bg-primary/90 shadow-sm">
              Quyên Góp Ngay
            </button>
            <button className="px-8 py-3 bg-surface-container-lowest text-primary rounded-xl font-bold text-sm transition-colors hover:bg-surface-container border border-outline-variant/10">
              Tìm Hiểu Thêm
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

