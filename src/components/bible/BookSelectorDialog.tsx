'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { getBooksByTestament, getBookMeta } from '@/services/bible-service';
import { useBibleReaderStore } from '@/store/bible-reader-store';
import { ScrollArea } from '@/components/ui/scroll-area';

export function BookSelectorDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { goTo, currentPosition } = useBibleReaderStore();
  const oldTestament = getBooksByTestament('old');
  const newTestament = getBooksByTestament('new');

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const handleBookSelect = (bookId: string) => {
    setSelectedBookId(bookId);
  };

  const handleChapterSelect = (chapter: number) => {
    if (selectedBookId) {
      goTo(selectedBookId, chapter);
      onOpenChange(false);
      setSelectedBookId(null);
    }
  };

  // If a book is selected, show its chapters
  if (selectedBookId) {
    const bookMeta = getBookMeta(selectedBookId);
    if (!bookMeta) return null;

    const chapters = Array.from({ length: bookMeta.totalChapters }, (_, i) => i + 1);

    return (
      <Dialog open={open} onOpenChange={(val) => {
        if (!val) setSelectedBookId(null);
        onOpenChange(val);
      }}>
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col p-0 overflow-hidden bg-surface-container-lowest border-0 shadow-lg">
          <DialogHeader className="px-6 py-4 border-b border-outline-variant/30 flex-shrink-0 relative">
            <button
              onClick={() => setSelectedBookId(null)}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors text-xs uppercase tracking-widest font-bold flex items-center gap-1"
            >
              Trở lại
            </button>
            <DialogTitle className="font-headline text-center text-primary">{bookMeta.bookName}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-6">
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
              {chapters.map(ch => (
                <button
                  key={ch}
                  onClick={() => handleChapterSelect(ch)}
                  className={`aspect-square flex items-center justify-center rounded-xl font-bold transition-all border
                    ${currentPosition.bookId === selectedBookId && currentPosition.chapter === ch
                      ? 'bg-secondary text-on-primary border-secondary shadow-md scale-105'
                      : 'bg-surface-container hover:bg-surface-container-high border-outline-variant/20 text-on-surface hover:shadow-sm'
                    }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md h-[85vh] flex flex-col p-0 overflow-hidden bg-surface-container-lowest border-0 shadow-lg">
        <DialogHeader className="px-6 py-4 border-b border-outline-variant/30 flex-shrink-0">
          <DialogTitle className="font-headline text-center text-primary">Chọn Phiên Bản</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="new" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 pt-4 flex-shrink-0">
            <TabsList className="grid grid-cols-2 w-full bg-surface-container rounded-xl p-1">
              <TabsTrigger value="old" className="data-[state=active]:bg-surface-container-lowest rounded-lg font-bold data-[state=active]:text-primary data-[state=active]:shadow-sm">Cựu Ước</TabsTrigger>
              <TabsTrigger value="new" className="data-[state=active]:bg-surface-container-lowest rounded-lg font-bold data-[state=active]:text-primary data-[state=active]:shadow-sm">Tân Ước</TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1 overflow-auto">
            <TabsContent value="old" className="p-6 pt-4 m-0 space-y-2">
              {oldTestament.map(book => (
                <button
                  key={book.bookId}
                  onClick={() => handleBookSelect(book.bookId)}
                  className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-surface-container transition-colors group border border-transparent hover:border-outline-variant/10"
                >
                  <span className="font-bold text-on-surface group-hover:text-primary transition-colors">{book.bookName}</span>
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-2">
                    {book.totalChapters} Chương
                  </span>
                </button>
              ))}
            </TabsContent>
            <TabsContent value="new" className="p-6 pt-4 m-0 space-y-2">
              {newTestament.map(book => (
                <button
                  key={book.bookId}
                  onClick={() => handleBookSelect(book.bookId)}
                  className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-surface-container transition-colors group border border-transparent hover:border-outline-variant/10"
                >
                  <span className="font-bold text-on-surface group-hover:text-primary transition-colors">{book.bookName}</span>
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-2">
                    {book.totalChapters} Chương
                  </span>
                </button>
              ))}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
