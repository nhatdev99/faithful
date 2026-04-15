'use client';

import { ArrowLeft, Play, Pause, Settings2, ZoomIn, ZoomOut, Heart, Plus, ListMusic } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getHymnByNumber } from '@/services/hymn-service';
import { HymnSong } from '@/types/hymn';

export default function HymnDetailView() {
  const params = useParams();
  const id = params.id as string;
  const [hymn, setHymn] = useState<HymnSong | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = getHymnByNumber(parseInt(id));
    setHymn(data);
    setLoading(false);
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!hymn) {
    return <div className="min-h-screen flex items-center justify-center">Hymn not found</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top action bar */}
      <header className="sticky top-0 bg-surface-container-lowest/90 backdrop-blur border-b border-outline-variant/30 px-4 py-3 flex items-center gap-4 z-40">
        <Link href="/hymns">
          <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
        </Link>
        <div className="flex-1">
          <h2 className="font-bold text-primary line-clamp-1">{hymn.title}</h2>
          <p className="text-[10px] text-on-surface-variant">Thánh ca số {hymn.number} • {hymn.category}</p>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 text-on-surface-variant hover:text-secondary transition-colors">
            <Heart size={20} />
          </button>
          <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
            <Plus size={20} />
          </button>
        </div>
      </header>

      {/* Main Worship Control Panel */}
      <div className="bg-surface-container-high px-4 py-3 border-b border-outline-variant/30 flex flex-wrap gap-4 items-center justify-between text-sm">
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2 bg-surface-container p-1 rounded-lg">
            <button className="px-3 py-1 bg-surface-container-lowest rounded shadow-sm font-bold text-primary">Lyrics</button>
            <button className="px-3 py-1 font-bold text-on-surface-variant hover:text-primary transition-colors">Chords</button>
          </div>
          
          <div className="h-6 w-px bg-outline-variant/50 hidden md:block"></div>
          
          <div className="hidden md:flex items-center gap-2">
            <span className="text-on-surface-variant text-xs font-bold uppercase tracking-wider">Key</span>
            <div className="flex items-center gap-1 bg-surface-container rounded-lg p-1">
              <button className="px-2 text-on-surface-variant font-bold hover:text-primary">-</button>
              <span className="w-8 text-center font-bold text-primary">Bb</span>
              <button className="px-2 text-on-surface-variant font-bold hover:text-primary">+</button>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 items-center">
          <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors hidden sm:block">
            <ZoomOut size={18} />
          </button>
          <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors hidden sm:block">
            <ZoomIn size={18} />
          </button>
          
          <div className="h-6 w-px bg-outline-variant/50 hidden md:block"></div>
          
          <button className="flex items-center gap-2 px-4 py-1.5 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-sm ml-2">
            <Play size={16} fill="currentColor" /> Auto-Scroll
          </button>
        </div>
      </div>

      {/* Lyrics Display */}
      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-12">
        <div className="max-w-2xl mx-auto space-y-12 pb-24 text-center md:text-left">
          {hymn.lyrics.map((verse, index) => (
            <div key={index} className="space-y-4">
              <h3 className="text-sm font-bold text-secondary uppercase tracking-widest">Câu {index + 1}</h3>
              <p className="font-headline text-2xl md:text-3xl lg:text-4xl leading-relaxed text-primary">
                {verse}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
