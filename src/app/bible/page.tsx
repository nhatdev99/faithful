'use client';

import { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Settings2, Bookmark, Search, X, Copy, Share } from 'lucide-react';
import { useSession } from "@/components/AuthProvider";
import { useBibleReaderStore } from '@/store/bible-reader-store';
import { getBookMeta } from '@/services/bible-service';
import { BookSelectorDialog } from '@/components/bible/BookSelectorDialog';
import { SearchDialog } from '@/components/bible/SearchDialog';
import { VerseItem } from '@/components/bible/VerseItem';
import { saveVerseToCollection, saveManyVersesToCollection } from '@/lib/actions/bible-actions';
import { toast } from 'sonner';
import Link from 'next/link';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function BibleReaderPage() {
  const { user } = useSession();
  const {
    currentPosition,
    currentChapterData,
    isLoading,
    loadChapterData,
    nextChapter,
    prevChapter,
    recordReading
  } = useBibleReaderStore();

  const scrollContainerRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);

  // Selection states
  const [selectedVerses, setSelectedVerses] = useState<{verse: number, text: string}[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const bookMeta = currentPosition ? getBookMeta(currentPosition.bookId) : null;
  const bookName = bookMeta?.bookName || 'Sáng Thế Ký';

  useEffect(() => {
    setMounted(true);
    loadChapterData();
  }, [loadChapterData]);

  // Scroll to top or specific verse when position changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      if (currentPosition.verse > 1) {
        // Wait slightly for data to be fully rendered
        setTimeout(() => {
          const element = document.getElementById(`v-${currentPosition.verse}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setHighlightedVerse(currentPosition.verse);

            // Clear highlight after 3 seconds
            setTimeout(() => setHighlightedVerse(null), 3000);
          }
        }, 100);
      } else {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [currentPosition.bookId, currentPosition.chapter, currentPosition.verse]);

  const handleNextChapter = async () => {
    nextChapter();
    if (user?.id) {
      await recordReading(user.id);
    }
    // Clear selection on chapter change
    setIsSelectionMode(false);
    setSelectedVerses([]);
  };

  const handlePrevChapter = async () => {
    prevChapter();
    if (user?.id) {
      await recordReading(user.id);
    }
    // Clear selection on chapter change
    setIsSelectionMode(false);
    setSelectedVerses([]);
  };

  const handleSaveVerse = async (verse: number, text: string) => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để lưu câu Kinh Thánh");
      return { success: false };
    }

    const res = await saveVerseToCollection({
      userId: user.id,
      bookId: currentPosition.bookId,
      chapter: currentPosition.chapter,
      verse,
      text,
    });

    if (res.success) {
      toast.success(`Đã lưu ${bookName} ${currentPosition.chapter}:${verse}`);
      return { success: true };
    }

    toast.error(res.error || "Không thể lưu câu Kinh Thánh");
    return { success: false };
  };

  const toggleVerseSelection = (verseNum: number, text: string) => {
    setIsSelectionMode(true);
    setSelectedVerses(prev => {
      const exists = prev.find(v => v.verse === verseNum);
      if (exists) {
        return prev.filter(v => v.verse !== verseNum);
      } else {
        return [...prev, { verse: verseNum, text }].sort((a, b) => a.verse - b.verse);
      }
    });
  };

  const handleCopySelected = () => {
    const text = selectedVerses
      .map(v => `${v.verse}. ${v.text}`)
      .join('\n');
    const citation = `${bookName} ${currentPosition.chapter}:${selectedVerses.map(v => v.verse).join(',')}`;
    
    navigator.clipboard.writeText(`${citation}\n\n${text}`);
    toast.success("Đã sao chép các câu đã chọn");
  };

  const handleSaveAllSelected = async () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để lưu");
      return;
    }

    const res = await saveManyVersesToCollection({
      userId: user.id,
      verses: selectedVerses.map(v => ({
        bookId: currentPosition.bookId,
        chapter: currentPosition.chapter,
        verse: v.verse,
        text: v.text
      }))
    });

    if (res.success) {
      toast.success(`Đã lưu ${res.count} câu vào bộ sưu tập`);
      setIsSelectionMode(false);
      setSelectedVerses([]);
    } else {
      toast.error("Có lỗi xảy ra khi lưu");
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* ── Top Bar (Book & Chapter Selector) ── */}
      <header className="sticky top-0 bg-surface-container-lowest/90 backdrop-blur border-b border-outline-variant/30 px-4 md:px-8 py-3 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectorOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container hover:bg-surface-container-high rounded-lg transition-colors"
          >
            <span className="font-headline font-bold text-primary">
              {bookName}
            </span>
            <span className="w-px h-4 bg-outline-variant/50 mx-1"></span>
            <span className="font-bold text-primary">{currentPosition.chapter}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container rounded-full hidden sm:block"
          >
            <Search size={20} />
          </button>
          <button className="p-2 text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container rounded-full">
            <Settings2 size={20} />
          </button>
        </div>
      </header>

      {/* ── Main Reader Content ── */}
      <main
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 md:px-8 py-12"
      >
        <div className="max-w-3xl mx-auto pb-24">

          <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary mb-12 text-center md:text-left transition-all">
            {bookName}
          </h1>
          <h2 className="font-headline text-4xl md:text-5xl font-bold text-primary mb-12 text-center md:text-left transition-all">
            {currentPosition.chapter}
          </h2>

          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-4 bg-surface-variant rounded w-3/4"></div>
              <div className="h-4 bg-surface-variant rounded w-full"></div>
              <div className="h-4 bg-surface-variant rounded w-5/6"></div>
              <div className="h-4 bg-surface-variant rounded w-full"></div>
            </div>
          ) : (
            <div className="font-body leading-relaxed text-lg md:text-2xl text-on-surface text-justify">
              {currentChapterData?.sections.map((section, idx) => (
                <div key={idx} className="mb-8">
                  {section.title && (
                    <h3 className="font-headline text-2xl md:text-3xl font-bold text-secondary mb-6 mt-10 first:mt-0 transition-all">
                      {section.title}
                    </h3>
                  )}
                  <div className="paragraph-section inline">
                    {section.verses.map((verse) => (
                      <VerseItem 
                        key={verse.verse}
                        verse={verse}
                        bookId={currentPosition.bookId}
                        chapter={currentPosition.chapter}
                        isHighlighted={highlightedVerse === verse.verse}
                        isSelected={selectedVerses.some(v => v.verse === verse.verse)}
                        isSelectionMode={isSelectionMode}
                        onToggleSelection={(num) => toggleVerseSelection(num, verse.text)}
                        onSave={handleSaveVerse}
                        onQuote={() => {
                          setIsSelectionMode(true);
                          toggleVerseSelection(verse.verse, verse.text);
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {(!currentChapterData?.sections || currentChapterData.sections.length === 0) && (
                <p className="text-on-surface-variant italic">Không có dữ liệu cho chương này.</p>
              )}
            </div>
          )}

          {/* ── Bottom Navigation Info ── */}
          <div className="mt-20 pt-8 border-t border-outline-variant/30 flex justify-between items-center">
            <button
              onClick={handlePrevChapter}
              className="flex items-center gap-2 px-6 py-3 bg-surface-container hover:bg-surface-container-high rounded-2xl transition-all text-on-surface-variant hover:text-primary font-bold shadow-sm"
            >
              <ChevronLeft size={20} />
              <span className="hidden sm:inline">Chương trước</span>
            </button>
            <button
              onClick={handleNextChapter}
              className="flex items-center gap-2 px-6 py-3 bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 rounded-2xl transition-all text-primary font-bold shadow-sm"
            >
              <span className="hidden sm:inline">Chương tiếp</span>
              <ChevronRight size={20} />
            </button>
          </div>

        </div>
      </main>

      {/* ── Selection Floating Toolbar ── */}
      {isSelectionMode && selectedVerses.length > 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-surface-container-high/90 backdrop-blur-xl border border-primary/20 rounded-full px-4 py-2 shadow-2xl flex items-center gap-4">
            <div className="px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
              <span className="text-sm font-bold text-primary">
                Đã chọn {selectedVerses.length} câu
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <button 
                onClick={handleCopySelected}
                className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                title="Sao chép"
              >
                <Copy size={20} />
              </button>
              <button 
                onClick={handleSaveAllSelected}
                className="p-2 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 rounded-full transition-all"
                title="Lưu tất cả"
              >
                <Bookmark size={20} />
              </button>
              <button 
                className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                title="Đăng bài viết"
              >
                <Share size={20} />
              </button>
            </div>
            
            <div className="w-px h-6 bg-outline-variant/30 mx-1" />
            
            <button 
              onClick={() => {
                setIsSelectionMode(false);
                setSelectedVerses([]);
              }}
              className="p-2 text-on-surface-variant hover:text-error-fixed hover:bg-error-fixed/10 rounded-full transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* ── Dialogs ── */}
      <BookSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
