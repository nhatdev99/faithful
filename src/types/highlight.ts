// Highlight model – aligns with SRS §5.3.1
export interface Highlight {
  id: string; // unique identifier (e.g., UUID)
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  selectionText: string; // highlighted text content
  color?: string; // optional color label
  createdAt: string; // ISO 8601 timestamp
}
