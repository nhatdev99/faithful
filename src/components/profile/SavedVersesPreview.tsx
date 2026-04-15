"use client";

import React from "react";
import { Heart, Share2 } from "lucide-react";
import { getBookMeta } from "@/services/bible-service";
import Link from "next/link";

interface SavedVersesPreviewProps {
  verses: {
    id: string;
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  }[];
  totalCount: number;
}

export const SavedVersesPreview: React.FC<SavedVersesPreviewProps> = ({ verses, totalCount }) => {
  return (
    <section className="mb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
      <div className="flex justify-between items-baseline mb-10">
        <h2 className="text-3xl font-headline text-primary">Câu Gốc Đã Lưu</h2>
        <Link 
          href="/collections" 
          className="text-secondary font-bold text-sm hover:underline flex items-center gap-1 group"
        >
          Xem tất cả ({totalCount})
          <span className="material-symbols-outlined text-xs transition-transform group-hover:translate-x-1">arrow_forward_ios</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {verses.map((v, idx) => {
          const bookName = getBookMeta(v.bookId)?.bookName || v.bookId;
          
          return (
            <div 
              key={v.id}
              className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 shadow-sm hover:shadow-xl transition-all duration-500 group relative overflow-hidden"
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              {/* Artistic Quote Icon */}
              <span 
                className="material-symbols-outlined text-secondary mb-4 opacity-50 group-hover:opacity-100 transition-opacity" 
                style={{ fontSize: "3rem" }}
              >
                format_quote
              </span>

              <div className="relative z-10">
                <p className="font-headline text-lg text-primary leading-relaxed mb-6 italic">
                  "{v.text}"
                </p>
                <div className="flex justify-between items-center pt-4 border-t border-outline-variant/5">
                  <span className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">
                    {bookName} {v.chapter}:{v.verse}
                  </span>
                  <div className="flex gap-1">
                    <button className="p-2 text-outline-variant hover:text-error transition-colors">
                      <Heart size={18} />
                    </button>
                    <button className="p-2 text-outline-variant hover:text-primary transition-colors">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {verses.length === 0 && (
          <div className="col-span-full py-20 text-center bg-surface-container-low rounded-2xl border-2 border-dashed border-outline-variant/20">
            <p className="text-on-surface-variant font-medium italic">
              Bro chưa lưu câu Kinh Thánh nào. Hãy bắt đầu hành trình của mình nhé!
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
