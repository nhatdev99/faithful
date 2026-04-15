"use client";

import { Calendar, Settings, Bookmark, FileText, Plus, Share, ArrowRight, Book, Music, MessageCircle, PenTool, CheckCircle, Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import { Streak } from "@/types/streak";
import { getStreak } from "@/services/streak-service";

export default function Home() {
  const { user } = useSession();
  const [streak, setStreak] = useState<Streak | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadStreak();
    }
  }, [user]);

  const loadStreak = async () => {
    if (!user?.id) return;
    const data = await getStreak(user.id);
    setStreak(data);
  };
  return (
    <div className="min-h-screen pb-24 lg:pb-12">
      {/* ── Hero / Verse of the Day ── */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto pt-8 mb-12">
        <div className="relative overflow-hidden rounded-xl bg-surface min-h-[320px] flex items-center shadow-sm" >
          <div className="absolute inset-0 z-0 bg-surface-container" style={{ backgroundImage: "url('https://i.postimg.cc/hj1TCnnR/pngtree-grass-plant-earth-leaves-picture-image-2383232.png')", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/40 to-transparent z-10"></div>
          </div>
          <div className="relative z-10 p-8 md:p-16 max-w-2xl">
            <span className="text-secondary font-bold tracking-widest uppercase text-xs mb-4 block">Câu Gốc Trong Ngày</span>
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary mb-6 leading-tight italic">
              "Chúa là Đấng chăn giữ tôi, tôi sẽ chẳng thiếu thốn gì."
            </h2>
            <p className="text-on-surface/70 font-medium mb-8 font-body">— Thi-thiên 23:1</p>
            <div className="flex gap-4">
              <button className="bg-primary hover:bg-primary/90 text-[#fff] px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                <Share size={18} /> Chia sẻ
              </button>
              <button className="text-primary border border-primary/20 hover:bg-primary/5 px-6 py-3 rounded-xl font-semibold transition-all active:scale-95">
                Lưu lại
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 md:px-8 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Lõi Cột Trái (8 cols trên Desktop) */}
        <div className="md:col-span-8 space-y-8">

          {/* Hành Trình Hàng Ngày (Streak / Calendar Progress) */}
          <div className="bg-surface-container-low p-8 rounded-xl shadow-sm">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h3 className="text-2xl font-headline font-bold text-primary mb-1">Hành trình hàng ngày</h3>
                <p className="text-sm text-on-surface/60 font-medium">
                  {streak ? `Bạn đã duy trì thói quen ${streak.currentStreak} ngày liên tiếp!` : "Đăng nhập để theo dõi hành trình đọc Kinh Thánh"}
                </p>
              </div>
              <div className="text-right">
                <span className="text-4xl font-headline text-secondary font-bold">{streak?.currentStreak || 0}</span>
                <p className="text-[10px] uppercase tracking-widest text-secondary font-bold">Ngày</p>
              </div>
            </div>

            <div className="flex justify-between gap-2 overflow-x-auto pb-2">
              {['T2', 'T3', 'T4'].map(day => (
                <div key={day} className="flex-1 min-w-[40px] aspect-square bg-surface-container-highest rounded-lg flex flex-col items-center justify-center border border-secondary/10">
                  <span className="text-[10px] text-on-surface/40 mb-1 font-bold">{day}</span>
                  <CheckCircle size={16} className="text-secondary" fill="currentColor" stroke="white" />
                </div>
              ))}
              <div className="flex-1 min-w-[40px] aspect-square bg-secondary-container rounded-lg flex flex-col items-center justify-center shadow-sm">
                <span className="text-[10px] text-on-secondary-container font-bold mb-1">Nay</span>
                <Clock size={16} className="text-secondary" />
              </div>
              {['T6', 'T7', 'CN'].map(day => (
                <div key={day} className="flex-1 min-w-[40px] aspect-square bg-surface rounded-lg flex flex-col items-center justify-center border border-outline-variant/15 opacity-50">
                  <span className="text-[10px] text-on-surface/40 mb-1 font-bold">{day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Continue Reading Card */}
          <div className="bg-primary text-on-primary p-8 rounded-xl flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Book size={120} strokeWidth={1} />
            </div>
            <div className="z-10 text-center md:text-left">
              <h3 className="text-xl font-headline font-bold mb-2">Tiếp tục đọc</h3>
              <p className="text-on-primary text-sm font-medium">Lần cuối tại: <span className="text-secondary-fixed-dim">Sáng thế ký 12:4</span></p>
            </div>
            <Link href="/bible" className="z-10 bg-surface text-primary px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all hover:text-surface hover:bg-secondary/90 active:scale-95 shadow-lg shadow-black/20">
              Mở ngay <ArrowRight size={20} />
            </Link>
          </div>

          {/* Bento Quick Access */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link href="/bible" className="bg-surface-container-high p-6 rounded-xl text-center group transition-all hover:bg-surface-container-highest flex flex-col items-center shadow-sm">
              <Book className="text-primary mb-3 group-hover:scale-110 transition-transform" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Kinh Thánh</span>
            </Link>
            <Link href="/hymns" className="bg-surface-container-high p-6 rounded-xl text-center group transition-all hover:bg-surface-container-highest flex flex-col items-center shadow-sm">
              <Music className="text-primary mb-3 group-hover:scale-110 transition-transform" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Thánh Ca</span>
            </Link>
            <Link href="/notes" className="bg-surface-container-high p-6 rounded-xl text-center group transition-all hover:bg-surface-container-highest flex flex-col items-center shadow-sm">
              <PenTool className="text-primary mb-3 group-hover:scale-110 transition-transform" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Ghi Chú</span>
            </Link>
            <Link href="/community" className="bg-surface-container-high p-6 rounded-xl text-center group transition-all hover:bg-surface-container-highest flex flex-col items-center shadow-sm">
              <MessageCircle className="text-primary mb-3 group-hover:scale-110 transition-transform" size={28} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface/80">Cộng Đồng</span>
            </Link>
          </div>

          {/* Lời Chúa Yêu Thích (Kế thừa từ Mock profile_journey) */}
          <div className="space-y-6 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-headline text-2xl font-bold text-primary">Lời Chúa Yêu Thích</h3>
              <button className="text-secondary text-xs font-bold hover:underline">View All</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-surface-container-lowest p-6 rounded-xl border-l-4 border-secondary shadow-sm">
                <p className="font-headline italic text-lg text-primary leading-relaxed">"Phước cho những kẻ nhu mì, vì sẽ hưởng được đất."</p>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Ma-thi-ơ 5:5</span>
                  <Bookmark className="text-secondary" size={16} fill="currentColor" />
                </div>
              </div>
              <div className="bg-surface-container-lowest p-6 rounded-xl border-l-4 border-secondary shadow-sm">
                <p className="font-headline italic text-lg text-primary leading-relaxed">"Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn gì."</p>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Thi Thiên 23:1</span>
                  <Bookmark className="text-secondary" size={16} fill="currentColor" />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Cột Phải (4 cols trên Desktop) */}
        <div className="md:col-span-4 space-y-8">

          {/* SVG Progress Circle Widget (Tiến độ đọc Kinh Thánh) */}
          <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border-l-4 border-secondary flex flex-col items-center relative overflow-hidden">
            <h4 className="font-headline font-bold text-lg text-primary mb-6 w-full text-left">Tiến độ đọc Kinh Thánh</h4>
            <div className="relative w-32 h-32 mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="56" stroke="currentColor" strokeWidth="8"></circle>
                {/* DashOffset toán học: 2 * PI * R = 2 * 3.14 * 56 = 351.8. 45% of 351.8 = 158.3. 351.8 - 158.3 = 193.5 */}
                <circle className="text-secondary" cx="64" cy="64" fill="transparent" r="56" stroke="currentColor" strokeDasharray="351.8" strokeDashoffset="193.5" strokeWidth="8" strokeLinecap="round"></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-primary">45%</span>
                <span className="text-[10px] text-on-surface/40 uppercase font-bold tracking-widest mt-1">Hoàn tất</span>
              </div>
            </div>
            <p className="text-center text-sm text-on-surface/60 font-medium italic mb-6">"Kế hoạch: Đọc trọn Kinh Thánh trong 1 năm"</p>
            <button className="w-full text-xs font-bold text-secondary uppercase tracking-widest hover:opacity-70 transition-opacity">Xem chi tiết kế hoạch</button>
          </div>

          {/* Ghi chú mới nhất */}
          <div className="bg-surface-container-low p-6 rounded-xl shadow-sm">
            <h4 className="font-headline font-bold text-lg text-primary mb-6 flex items-center justify-between">
              Ghi chú mới nhất
              <button className="text-secondary hover:text-secondary/80 transition-colors bg-surface-container w-8 h-8 flex items-center justify-center rounded-full">
                <Plus size={18} />
              </button>
            </h4>
            <div className="space-y-4">
              <div className="p-4 bg-surface rounded-lg group cursor-pointer hover:bg-surface-container transition-colors shadow-sm border border-outline-variant/10">
                <p className="text-sm font-bold text-primary mb-1 group-hover:text-secondary transition-colors">Suy ngẫm về Tình Yêu</p>
                <p className="text-xs text-on-surface/50 line-clamp-2">Đoạn kinh thánh Giăng 3:16 nhắc nhở tôi về sự hy sinh vô điều kiện...</p>
              </div>
              <div className="p-4 bg-surface rounded-lg group cursor-pointer hover:bg-surface-container transition-colors shadow-sm border border-outline-variant/10">
                <p className="text-sm font-bold text-primary mb-1 group-hover:text-secondary transition-colors">Lời hứa bình an</p>
                <p className="text-xs text-on-surface/50 line-clamp-2">Khi cảm thấy lo âu, Phi-líp 4:6-7 là điểm tựa vững chắc...</p>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
