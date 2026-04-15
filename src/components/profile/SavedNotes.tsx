interface SavedNote {
  id: string;
  date: string;
  title: string;
  excerpt: string;
}

interface SavedNotesProps {
  notes: SavedNote[];
}

export function SavedNotes({ notes }: SavedNotesProps) {
  return (
    <div className="bg-[#e4e4cc] rounded-xl p-8 h-full">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-serif text-2xl font-bold text-[#00003c]">Saved Notes</h3>
        <span className="material-symbols-outlined text-[#00003c]/40">note_stack</span>
      </div>
      <div className="space-y-8">
        {notes.map((note) => (
          <div key={note.id} className="group cursor-pointer">
            <p className="text-[10px] font-bold text-[#775a19] uppercase mb-1">{note.date}</p>
            <h4 className="font-bold text-[#00003c] mb-2 group-hover:text-[#775a19] transition-colors">
              {note.title}
            </h4>
            <p className="text-sm text-[#464653] line-clamp-2">{note.excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}