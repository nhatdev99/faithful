interface SavedVerse {
  id: string;
  text: string;
  reference: string;
  bookId: string;
  chapter: number;
  verse: number;
}

interface SavedVersesProps {
  verses: SavedVerse[];
}

export function SavedVerses({ verses }: SavedVersesProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-2xl font-bold text-[#00003c]">Lời Chúa Yêu Thích</h3>
        <button className="text-[#775a19] text-xs font-bold hover:underline">View All</button>
      </div>
      <div className="space-y-4">
        {verses.map((verse) => (
          <div 
            key={verse.id}
            className="bg-[#f5f5dc] p-6 rounded-xl border-l-4 border-[#775a19] shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <p className="font-serif italic text-lg text-[#00003c] leading-relaxed">
              &ldquo;{verse.text}&rdquo;
            </p>
            <div className="mt-4 flex justify-between items-center">
              <span className="text-xs font-bold text-[#464653] uppercase tracking-wider">{verse.reference}</span>
              <span className="material-symbols-outlined text-[#775a19] text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                bookmark
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}