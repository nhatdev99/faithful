// Hymn model – aligns with SRS §5.5, §7.4
export interface HymnChord {
  line: number; // line index in lyrics
  chord: string; // e.g., "C", "G7", "Am"
  position: number; // character position in the line
}

export interface HymnSong {
  id: string;
  number: number;
  title: string;
  lyrics: string[]; // array of lines
  category: "primary" | "other";
  key?: string; // original key (e.g., "C", "G")
  chords?: HymnChord[]; // optional chord annotations
  sheetUrl?: string; // URL to sheet music image/PDF
  createdAt: string;
  updatedAt: string;
}

export interface SetlistItem {
  hymnId: string;
  order: number;
  key?: string; // transposed key for this performance
}

export interface Setlist {
  id: string;
  userId: string;
  name: string;
  items: SetlistItem[];
  createdAt: string;
  updatedAt: string;
}