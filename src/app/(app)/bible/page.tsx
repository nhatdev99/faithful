'use client';

import { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Settings2, Bookmark, Search, X, Copy, Share, ImagePlus, Pencil } from 'lucide-react';
import { useSession } from "@/components/AuthProvider";
import { useBibleReaderStore } from '@/store/bible-reader-store';
import { getBookMeta } from '@/services/bible-service';
import { BookSelectorDialog } from '@/components/bible/BookSelectorDialog';
import { SearchDialog } from '@/components/bible/SearchDialog';
import { VerseItem } from '@/components/bible/VerseItem';
import { saveVerseToCollection, saveManyVersesToCollection } from '@/lib/actions/bible-actions';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MarkdownRichEditor } from '@/components/editor/MarkdownRichEditor';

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
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareContent, setShareContent] = useState("");
  const [shareImageUrl, setShareImageUrl] = useState("");
  const [showShareImageInput, setShowShareImageInput] = useState(false);
  const [shareImagePreviewError, setShareImagePreviewError] = useState(false);
  const [shareSubmitting, setShareSubmitting] = useState(false);
  const [enableTapToSelect, setEnableTapToSelect] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  // Selection states
  const [selectedVerses, setSelectedVerses] = useState<{ verse: number, text: string }[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const bookMeta = currentPosition ? getBookMeta(currentPosition.bookId) : null;
  const bookName = bookMeta?.bookName || 'Sáng Thế Ký';

  useEffect(() => {
    setMounted(true);
    loadChapterData();
  }, [loadChapterData]);

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;

    const media = window.matchMedia("(max-width: 1024px), (pointer: coarse)");
    const update = () => setEnableTapToSelect(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [mounted]);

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
      toast.success(`ÄÃ£ lÆ°u ${bookName} ${currentPosition.chapter}:${verse}`);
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

  const openShareDialog = (verses: { verse: number; text: string }[]) => {
    if (verses.length === 0) return;

    const citation = `${bookName} ${currentPosition.chapter}:${verses.map((v) => v.verse).join(",")}`;
    const quoted = verses.map((v) => `> ${v.verse}. ${v.text}`).join("\n");
    const content = [`## Trích dẫn Kinh Thánh: ${citation}`, "", quoted, "", "_Chia sẻ từ Kinh Thánh_"].join("\n");

    setShareContent(content);
    setShareImageUrl("");
    setShowShareImageInput(false);
    setShareImagePreviewError(false);
    setShareDialogOpen(true);
  };

  const handleShareSelectedToCommunity = () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để chia sẻ vào cộng đồng");
      return;
    }

    if (selectedVerses.length === 0) {
      toast.error("Hãy chọn ít nhất một câu để chia sẻ");
      return;
    }

    openShareDialog(selectedVerses);
  };

  const submitSharedPost = async () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để chia sẻ vào cộng đồng");
      return;
    }

    const content = shareContent.trim();
    if (!content) {
      toast.error("Nội dung bài viết không được để trống");
      return;
    }

    try {
      setShareSubmitting(true);
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          imageUrl: shareImageUrl.trim() || null,
          communityId: null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể chia sẻ vào cộng đồng lúc này");
      }

      toast.success("Đã chia sẻ vào cộng đồng");
      setShareDialogOpen(false);
      setShareContent("");
      setShareImageUrl("");
      setShowShareImageInput(false);
      setShareImagePreviewError(false);
      setIsSelectionMode(false);
      setSelectedVerses([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể chia sẻ lúc này");
    } finally {
      setShareSubmitting(false);
    }
  };

  const openNoteDialogFromSelected = () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để tạo ghi chú");
      return;
    }

    if (selectedVerses.length === 0) {
      toast.error("Hãy chọn ít nhất một câu để ghi chú");
      return;
    }

    const reference = `${bookName} ${currentPosition.chapter}:${selectedVerses.map((v) => v.verse).join(",")}`;
    const verseLines = selectedVerses.map((v) => `${v.verse}. ${v.text}`).join("\n");

    setNoteTitle(reference);
    setNoteContent(`${reference}\n\n${verseLines}\n\nSuy ngẫm:`);
    setNoteDialogOpen(true);
  };

  const submitNoteFromSelection = async () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập để tạo ghi chú");
      return;
    }

    if (selectedVerses.length === 0) {
      toast.error("Hãy chọn ít nhất một câu để ghi chú");
      return;
    }

    const content = noteContent.trim();
    if (!content) {
      toast.error("Nội dung ghi chú không được để trống");
      return;
    }

    try {
      setNoteSubmitting(true);
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: currentPosition.bookId,
          chapter: currentPosition.chapter,
          verse: selectedVerses[0].verse,
          title: noteTitle.trim() || null,
          content,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể lưu ghi chú");
      }

      toast.success("Đã lưu ghi chú");
      setNoteDialogOpen(false);
      setNoteTitle("");
      setNoteContent("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu ghi chú");
    } finally {
      setNoteSubmitting(false);
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Đang tải...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* â”€â”€ Top Bar (Book & Chapter Selector) â”€â”€ */}
      <header className="sticky top-0 backdrop-blur border-b border-outline-variant/30 px-4 md:px-8 py-3 flex items-center justify-between z-40">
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

      {/* â”€â”€ Main Reader Content â”€â”€ */}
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
                        enableTapToSelect={enableTapToSelect}
                        onToggleSelection={(num) => toggleVerseSelection(num, verse.text)}
                        onSave={handleSaveVerse}
                        onQuote={() => {
                          openShareDialog([{ verse: verse.verse, text: verse.text }]);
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

          {/* â”€â”€ Bottom Navigation Info â”€â”€ */}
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

      {/* â”€â”€ Selection Floating Toolbar â”€â”€ */}
      {isSelectionMode && selectedVerses.length > 0 && (
        <div className="fixed bottom-20 md:bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 duration-300 max-w-[95vw]">
          <div className="bg-surface-container-high/90 backdrop-blur-xl border border-primary/20 rounded-full px-2 sm:px-4 py-2 shadow-2xl flex items-center gap-2 sm:gap-4 overflow-hidden">
            <div className="px-2 sm:px-3 py-1 bg-primary/10 rounded-full border border-primary/20 flex-shrink-0">
              <span className="text-xs sm:text-sm font-bold text-primary whitespace-nowrap">
                <span className="hidden sm:inline">Đã chọn </span>
                {selectedVerses.length}
                <span className="hidden sm:inline"> câu</span>
              </span>
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                onClick={handleCopySelected}
                className="p-1.5 sm:p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                title="Sao chép"
              >
                <Copy size={18} className="sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={handleSaveAllSelected}
                className="p-1.5 sm:p-2 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 rounded-full transition-all"
                title="Lưu tất cả"
              >
                <Bookmark size={18} className="sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={openNoteDialogFromSelected}
                className="p-1.5 sm:p-2 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 rounded-full transition-all"
                title="Ghi chú"
              >
                <Pencil size={18} className="sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={handleShareSelectedToCommunity}
                className="p-1.5 sm:p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                title="Đăng bài viết"
              >
                <Share size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="w-px h-6 bg-outline-variant/30 mx-0.5 sm:mx-1 flex-shrink-0" />

            <button
              onClick={() => {
                setIsSelectionMode(false);
                setSelectedVerses([]);
              }}
              className="p-1.5 sm:p-2 text-on-surface-variant hover:text-error-fixed hover:bg-error-fixed/10 rounded-full transition-all flex-shrink-0"
            >
              <X size={18} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      )}

      {/* â”€â”€ Dialogs â”€â”€ */}
      <BookSelectorDialog open={selectorOpen} onOpenChange={setSelectorOpen} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <Dialog
        open={noteDialogOpen}
        onOpenChange={(open) => {
          setNoteDialogOpen(open);
          if (!open) {
            setNoteTitle("");
            setNoteContent("");
          }
        }}
      >
        <DialogContent className="sm:max-w-xl bg-surface-container-lowest">
          <DialogHeader>
            <DialogTitle>Tạo ghi chú</DialogTitle>
            <DialogDescription>
              Lưu lại suy ngẫm của bạn từ câu Kinh Thánh đã chọn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Tiêu đề ghi chú"
              className="w-full rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-secondary"
              disabled={noteSubmitting}
            />
            <MarkdownRichEditor
              value={noteContent}
              onChange={setNoteContent}
              placeholder="Nội dung ghi chú..."
              disabled={noteSubmitting}
              minHeightClassName="min-h-[220px]"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border border-outline-variant/30 px-4 py-2 text-sm hover:bg-surface-container"
              onClick={() => setNoteDialogOpen(false)}
              disabled={noteSubmitting}
            >
              Huy
            </button>
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              onClick={submitNoteFromSelection}
              disabled={noteSubmitting}
            >
              {noteSubmitting ? "Đang lưu..." : "Lưu ghi chú"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={shareDialogOpen}
        onOpenChange={(open) => {
          setShareDialogOpen(open);
          if (!open) {
            setShareContent("");
            setShareImageUrl("");
            setShowShareImageInput(false);
            setShareImagePreviewError(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-2xl bg-surface-container-lowest">
          <DialogHeader>
            <DialogTitle>Đăng bài vào Cộng đồng</DialogTitle>
            <DialogDescription>
              Chỉnh sửa nội dung trước khi đăng. Bạn có thể thêm link hình ảnh.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <textarea
              value={shareContent}
              onChange={(e) => setShareContent(e.target.value)}
              className="min-h-[220px] w-full resize-y rounded-lg border border-outline-variant/30 bg-transparent p-3 text-sm outline-none focus:border-secondary"
              placeholder="Nội dung bài viết..."
              disabled={shareSubmitting}
            />

            <button
              type="button"
              onClick={() => {
                if (showShareImageInput) {
                  setShareImageUrl("");
                }
                setShowShareImageInput((prev) => !prev);
                setShareImagePreviewError(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/30 px-3 py-2 text-sm hover:bg-surface-container"
              disabled={shareSubmitting}
            >
              <ImagePlus size={16} />
              {showShareImageInput ? "Ẩn ảnh" : "Thêm ảnh"}
            </button>

            {showShareImageInput ? (
              <div className="space-y-2">
                <input
                  type="url"
                  value={shareImageUrl}
                  onChange={(e) => {
                    setShareImageUrl(e.target.value);
                    setShareImagePreviewError(false);
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-secondary"
                  disabled={shareSubmitting}
                />

                {shareImageUrl.trim() && !shareImagePreviewError ? (
                  <div className="rounded-lg border border-outline-variant/20 bg-surface-container-low p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shareImageUrl}
                      alt="Share image preview"
                      className="max-h-[240px] w-full rounded-md object-cover"
                      onError={() => setShareImagePreviewError(true)}
                    />
                  </div>
                ) : null}

                {shareImageUrl.trim() && shareImagePreviewError ? (
                  <p className="text-xs text-destructive">Không xem trước được ảnh từ link này.</p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border border-outline-variant/30 px-4 py-2 text-sm hover:bg-surface-container"
              onClick={() => setShareDialogOpen(false)}
              disabled={shareSubmitting}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              onClick={submitSharedPost}
              disabled={shareSubmitting}
            >
              {shareSubmitting ? "Đang đăng..." : "Đăng bài"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}


