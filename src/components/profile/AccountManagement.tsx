"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { cn } from "@/lib/utils";

export const AccountManagement: React.FC = () => {
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const menuItems = [
    {
      icon: "notifications",
      label: "Thông báo & Nhắc nhở",
      color: "text-primary",
      bgColor: "bg-primary/5",
    },
    {
      icon: "lock",
      label: "Quyền riêng tư & Bảo mật",
      color: "text-primary",
      bgColor: "bg-primary/5",
    },
    {
      icon: "translate",
      label: "Ngôn ngữ: Tiếng Việt",
      color: "text-primary",
      bgColor: "bg-primary/5",
    },
  ];

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-700">
      {/* ── Joined Groups ── */}
      <div>
        <h2 className="text-3xl font-headline text-primary mb-8">Nhóm Đã Tham Gia</h2>
        <div className="space-y-4">
          <GroupItem 
            title="Cộng Đồng Thanh Tráng"
            meta="128 thành viên • Đang hoạt động"
            image="https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=2070&auto=format&fit=crop"
          />
          <GroupItem 
            title="Tĩnh Nguyện Mỗi Ngày"
            meta="2,450 thành viên • Bài học mới hôm nay"
            image="https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=2070&auto=format&fit=crop"
          />
        </div>
      </div>

      {/* ── Account Actions ── */}
      <div>
        <h2 className="text-3xl font-headline text-primary mb-8">Quản Lý Tài Khoản</h2>
        <div className="bg-surface-container-low rounded-2xl p-2 border border-outline-variant/10">
          {menuItems.map((item, idx) => (
            <div 
              key={idx}
              className="flex items-center justify-between p-4 hover:bg-surface-container rounded-xl transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110", item.bgColor, item.color)}>
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <span className="font-semibold text-on-surface">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-1 transition-transform" />
            </div>
          ))}

          <div 
            onClick={handleSignOut}
            className="flex items-center justify-between p-4 hover:bg-error-fixed/10 rounded-xl transition-all cursor-pointer group mt-1"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-error-fixed/5 flex items-center justify-center text-error-fixed transition-transform group-hover:scale-110">
                <span className="material-symbols-outlined">logout</span>
              </div>
              <span className="font-semibold text-error-fixed">Đăng xuất</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const GroupItem = ({ title, meta, image }: { title: string, meta: string, image: string }) => (
  <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-xl hover:bg-surface-container transition-all cursor-pointer border border-outline-variant/5 group">
    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 shadow-md transition-transform group-hover:rotate-3">
      <img src={image} alt={title} className="w-full h-full object-cover" />
    </div>
    <div className="flex-1">
      <h3 className="font-bold text-primary">{title}</h3>
      <p className="text-sm text-on-surface-variant font-medium">{meta}</p>
    </div>
    <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-1 transition-transform" />
  </div>
);
