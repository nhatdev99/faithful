// VerseCollection model – aligns with SRS §5.3.4 (Câu Gốc)
export interface VerseCollection {
  id: string; // UUID
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string; // cached verse text
  collectionName: string;
  pinned: boolean;
  tags?: string[];
  createdAt: string; // ISO 8601
}