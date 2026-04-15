"use client";

import React from "react";
import { Bolt } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpiritualJourneyProps {
  streak: {
    currentStreak: number;
    lastReadDate?: Date | null;
  } | null;
  chartData: { label: string; count: number; isToday: boolean }[];
}

export const SpiritualJourney: React.FC<SpiritualJourneyProps> = ({ streak, chartData }) => {
  const currentStreak = streak?.currentStreak || 0;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
      {/* ── Daily Streak Tracker ── */}
      <div className="lg:col-span-1 bg-surface-container-lowest p-8 rounded-2xl shadow-[0px_12px_32px_rgba(27,29,14,0.05)] border-l-4 border-secondary flex flex-col justify-between group transition-all hover:shadow-xl">
        <div>
          <h2 className="text-2xl font-headline text-primary mb-6">Hành Trình Tâm Linh</h2>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-6xl font-headline font-bold text-primary transition-all group-hover:scale-105 origin-left duration-500">
              {currentStreak}
            </span>
            <span className="text-on-surface-variant font-medium pb-1.5 tracking-wide text-xs">
              NGÀY LIÊN TIẾP
            </span>
          </div>
          <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
            Bạn đang giữ vững thói quen học lời Chúa. Tiếp tục duy trì nhé!
          </p>
        </div>
        
        <div className="flex gap-2">
          {/* Streak dots simulation */}
          {Array.from({ length: 7 }).map((_, i) => {
            const isActive = i < (currentStreak % 7 || (currentStreak > 0 ? 7 : 0));
            return (
              <div 
                key={i} 
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                  isActive 
                    ? "bg-secondary text-white" 
                    : i === 4 ? "bg-secondary-container text-secondary" : "bg-surface-container"
                )}
              >
                {isActive ? (
                  <span 
                    className="material-symbols-outlined text-sm"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    done
                  </span>
                ) : (
                  i === 4 ? <Bolt size={14} /> : null
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Reading History Bar Chart ── */}
      <div className="lg:col-span-2 bg-surface-container p-8 rounded-2xl relative overflow-hidden group">
        <div className="flex justify-between items-start mb-10 relative z-10">
          <h2 className="text-2xl font-headline text-primary">Thống Kê Đọc Kinh Thánh</h2>
          <span className="text-xs font-bold tracking-widest text-secondary uppercase">
            7 NGÀY QUA
          </span>
        </div>
        
        <div className="flex items-end justify-between h-48 gap-4 px-4 relative z-10">
          {chartData.map((day, idx) => {
            const maxVal = Math.max(...chartData.map(d => d.count), 1);
            const heightPercent = Math.max((day.count / maxVal) * 100, 5);
            
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-3 group/bar">
                <div 
                  className={cn(
                    "w-full rounded-t-lg transition-all duration-500 ease-out origin-bottom",
                    day.isToday 
                      ? "bg-secondary shadow-lg shadow-secondary/20" 
                      : "bg-primary/10 group-hover/bar:bg-primary/20"
                  )}
                  style={{ height: `${heightPercent}%` }}
                />
                <span className={cn(
                  "text-[10px] font-bold",
                  day.isToday ? "text-primary font-extrabold" : "text-on-surface-variant"
                )}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
