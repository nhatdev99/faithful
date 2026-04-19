"use client";

import Link from 'next/link';
import { Music, Sparkles, Library } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getHymns } from '@/services/hymn-service';
import { HymnSong } from '@/types/hymn';

export default function HymnsLibraryPage() {
  return (
    <div className="min-h-screen pb-24 lg:pb-12 bg-background select-none">
      <header className="px-4 md:px-8 py-12 lg:py-16 max-w-7xl mx-auto text-center">
        <div className="inline-block px-3 py-1 bg-[#a8812f]/10 rounded-full mb-4">
          <p className="text-[#a8812f] font-bold tracking-widest uppercase text-[10px]">Thư viện Thánh Ca</p>
        </div>
        <h2 className="text-4xl lg:text-5xl font-serif font-bold text-primary tracking-tight mb-4">Thánh Ca</h2>
        <div className="h-1 w-24 bg-gradient-to-r from-transparent via-[#a8812f]/40 to-transparent mx-auto"></div>
      </header>

      <section className="px-4 md:px-8 mt-4 max-w-4xl mx-auto h-[50vh] flex items-center justify-center">
        <div className="relative w-full">
          {/* Decorative Elements */}
          <div className="absolute -top-12 -left-12 opacity-10 blur-xl pointer-events-none">
            <Music size={120} className="text-secondary" />
          </div>
          <div className="absolute -bottom-12 -right-12 opacity-10 blur-xl pointer-events-none">
            <Library size={120} className="text-primary" />
          </div>

          <div className="bg-[#fbfbe2]/60 backdrop-blur-md border border-[#a8812f]/20 rounded-[2rem] p-10 md:p-16 shadow-xl relative overflow-hidden text-center">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary group">
                  <Music className="w-10 h-10 animate-pulse" />
                </div>
                <div className="absolute -top-1 -right-1 text-secondary">
                  <Sparkles size={24} />
                </div>
              </div>
            </div>

            <h3 className="text-2xl md:text-3xl font-serif font-bold text-primary mb-4 leading-tight">
              Giai Điệu Thờ Phượng <br /> Đang Được Chẩn Bị
            </h3>

            <p className="text-on-surface/70 leading-relaxed mb-10 max-w-md mx-auto">
              Chúng tôi đang tỉ mỉ xây dựng thư viện Thánh Ca với hơn 500 bài hát truyền thống và đương đại,
              kèm theo hợp âm và nội dung suy ngẫm cho mỗi bài hát.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Hợp âm', icon: 'Chord' },
                { label: 'Bản nhạc', icon: 'Sheet' },
                { label: 'Lời bài hát', icon: 'Lyrics' },
                { label: 'Lịch sử', icon: 'History' }
              ].map((item) => (
                <div key={item.label} className="bg-white/40 p-3 rounded-xl border border-[#a8812f]/5 flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-secondary/40 mb-2"></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60">{item.label}</span>
                </div>
              ))}
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
            >
              Quay lại Trang chủ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
