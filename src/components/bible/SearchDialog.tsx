'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { searchBible } from '@/services/search-service';
import { useBibleReaderStore } from '@/store/bible-reader-store';
import { Search } from 'lucide-react';
import { SearchResult } from '@/types';

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const { goTo } = useBibleReaderStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        try {
          const res = await searchBible(query);
          setResults(res);
        } catch (error) {
          console.error(error);
          setResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (bookId: string, chapter: number, verse: number) => {
    goTo(bookId, chapter, verse);
    onOpenChange(false);
    setQuery('');

    if (pathname !== '/bible') {
      router.push('/bible');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden max-w-2xl bg-surface-container-lowest top-[5%] translate-y-0 border-0 shadow-2xl rounded-2xl">
        <DialogTitle className="sr-only">Tìm kiếm Kinh Thánh</DialogTitle>
        <Command className="bg-transparent" shouldFilter={false}>
          <div className="flex items-center border-b border-outline-variant/20 px-4 bg-surface-container relative">
            <Search className="mr-3 h-5 w-5 shrink-0 text-primary" />
            <CommandInput
              placeholder="Tìm kiếm: Ví dụ 'Chúa là Đấng chăn giữ tôi'..."
              value={query}
              onValueChange={setQuery}
              className="flex h-16 w-full rounded-md bg-transparent py-4 text-base outline-none placeholder:text-on-surface-variant focus:outline-none border-none ring-0 focus:ring-0 text-primary font-bold shadow-none"
            />
            {isSearching && (
              <div className="absolute right-4 w-5 h-5 border-2 border-secondary border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
          <CommandList className="max-h-[70vh] overscroll-contain">
            <CommandEmpty className="py-16 text-center text-sm font-medium text-on-surface-variant bg-surface">
              {isSearching ? "Đang truy vấn nội dung Kinh Thánh..." : (query.length < 2 ? "Gõ ít nhất 2 ký tự để tìm kiếm" : "Không tìm thấy kết quả nào phù hợp.")}
            </CommandEmpty>

            {results.length > 0 && (
              <CommandGroup heading={`Kết quả tìm kiếm (${results.length})`} className="p-2">
                {results.map((item, idx) => (
                  <CommandItem
                    key={`${item.bookId}-${item.chapter}-${item.verse}-${idx}`}
                    onSelect={() => handleSelect(item.bookId, item.chapter, item.verse)}
                    value={`${item.bookId}-${item.chapter}-${item.verse}`}
                    className="flex flex-col items-start p-5 hover:bg-surface-container transition-colors rounded-xl cursor-pointer mb-1 border border-transparent aria-selected:bg-surface-container-high aria-selected:border-outline-variant/20"
                  >
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-2 flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-secondary inline-block"></span>
                      {item.bookName} {item.chapter}:{item.verse}
                    </span>
                    <p className="text-base text-on-surface leading-relaxed font-body">
                      <HighlightText text={item.text} highlight={query} />
                    </p>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

// Helper highlight component
function HighlightText({ text, highlight }: { text: string; highlight: string }) {
  if (!highlight.trim()) {
    return <span>{text}</span>;
  }

  // Highlight only the first few matched terms (naive approach to avoid heavy Regex issues)
  const terms = highlight.split(' ').filter(v => v.length > 1);
  if (terms.length === 0) return <span>{text}</span>;

  const regex = new RegExp(`(${terms.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? <span key={i} className="text-primary bg-secondary/20 font-bold px-1 rounded">{part}</span> : <span key={i}>{part}</span>
      )}
    </span>
  );
}
