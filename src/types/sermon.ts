// Sermon model – aligns with SRS §5.3.3
export interface VerseReference {
  bookId: string;
  chapter: number;
  verse: number;
}

export interface Sermon {
  id: string; // UUID
  userId: string;
  title: string;
  description?: string;
  content: string; // main sermon body
  verseReferences: VerseReference[]; // linked Bible verses
  tags?: string[];
  visibility: "private" | "group" | "public";
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}