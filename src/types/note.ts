// Note model – aligns with SRS §5.3.2
export interface Note {
  id: string; // UUID
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  title?: string;
  content: string;
  type: "note"; // discriminator
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}