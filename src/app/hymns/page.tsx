"use client";

import Link from 'next/link';
import { Search, Music, ListMusic, Plus, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getHymns } from '@/services/hymn-service';
import { HymnSong } from '@/types/hymn';

export default function HymnsLibraryPage() {
  const [hymns, setHymns] = useState<HymnSong[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = getHymns();
    setHymns(data);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-12 bg-background">
      <header className="px-4 md:px-8 py-8 lg:py-12 max-w-7xl mx-auto">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-headline font-bold text-primary tracking-tight">Thánh Ca</h2>
          <p className="text-secondary font-medium tracking-wide uppercase text-[10px]">Worship Library</p>
        </div>
      </header>

      <section className="px-4 md:px-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">

        {/* Main Library */}
        {/* <div className="flex-1 space-y-6">
          <div className="flex justify-between items-center bg-surface-container-low p-2 rounded-xl sticky top-0 z-10">
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-surface-container-lowest text-primary shadow-sm rounded-lg font-bold text-sm">Tất cả</button>
              <button className="px-4 py-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg font-bold text-sm">Thánh ca mới</button>
              <button className="px-4 py-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg font-bold text-sm hidden sm:block">Theo chủ đề</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hymns.map((hymn) => (
              <Link key={hymn.id} href={`/hymns/${hymn.id}`}>
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 hover:border-secondary transition-colors group cursor-pointer flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-lg bg-surface-variant flex items-center justify-center text-primary font-bold">
                    {hymn.number || hymn.id}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-primary group-hover:text-secondary transition-colors">{hymn.title}</h4>
                    <p className="text-xs text-on-surface-variant line-clamp-1">{hymn.lyrics[0]}</p>
                  </div>
                  <button className="text-outline-variant group-hover:text-primary transition-colors"><Play size={20} fill="currentColor" /></button>
                </div>
              </Link>
            ))}
          </div>
        </div> */}

        {/* Setlists / Playlists Sidebar */}
        {/* <div className="w-full md:w-80 space-y-6">
          <div className="bg-surface-container-high p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <ListMusic className="text-secondary" size={20} />
                <h3 className="font-headline font-bold text-lg text-primary">Setlists Của Tôi</h3>
              </div>
              <button className="p-1 text-primary hover:bg-surface-container rounded-md"><Plus size={18} /></button>
            </div>
            
            <div className="space-y-3">
              <div className="bg-surface-container-lowest p-3 rounded-lg border-l-4 border-secondary flex justify-between items-center group cursor-pointer">
                <div>
                  <h4 className="font-bold text-sm text-primary group-hover:text-secondary transition-colors">Lễ Chúa Nhật 24/11</h4>
                  <p className="text-[10px] text-on-surface-variant">4 bài hát</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center text-primary group-hover:bg-secondary group-hover:text-white transition-colors">
                  <Play size={14} fill="currentColor" />
                </div>
              </div>
              
              <div className="bg-surface-container-lowest p-3 rounded-lg border-l-4 border-outline-variant flex justify-between items-center group cursor-pointer">
                <div>
                  <h4 className="font-bold text-sm text-primary group-hover:text-secondary transition-colors">Nhóm Thanh Niên T6</h4>
                  <p className="text-[10px] text-on-surface-variant">3 bài hát</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center text-primary group-hover:bg-secondary group-hover:text-white transition-colors">
                  <Play size={14} fill="currentColor" />
                </div>
              </div>
            </div>
          </div>
        </div> */}

        {/* Đang phát triển */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className='w-full flex items-center justify-center'>
            <p className='text-on-surface-variant'>Đang phát triển</p>
          </div>
        </div>
      </section >
    </div >
  );
}
