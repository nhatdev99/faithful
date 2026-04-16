"use client";

import { useSession } from "@/components/AuthProvider";
import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { getNotes } from "@/services/note-service";
import { MarkdownRichEditor } from "@/components/editor/MarkdownRichEditor";
import { markdownToHtml } from "@/lib/markdown";
import { toast } from "sonner";

type NoteView = {
  id: string;
  title: string;
  content: string;
  bookId: string;
  chapter: number;
  verse: number;
};

function toNoteView(raw: Record<string, unknown>): NoteView {
  return {
    id: String(raw.id || ""),
    title: String(raw.title || "Untitled"),
    content: String(raw.content || ""),
    bookId: String(raw.book_id || raw.bookId || ""),
    chapter: Number(raw.chapter || 0),
    verse: Number(raw.verse || 0),
  };
}

export default function NotesPage() {
  const { user } = useSession();
  const [notes, setNotes] = useState<NoteView[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [workingNoteId, setWorkingNoteId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, Omit<NoteView, "id">>>({});

  const [bookId, setBookId] = useState("gen");
  const [chapter, setChapter] = useState(1);
  const [verse, setVerse] = useState(1);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const loadNotes = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getNotes(user.id);
    setNotes((Array.isArray(data) ? data : []).map((n) => toNoteView(n as unknown as Record<string, unknown>)));
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      void loadNotes();
    }
  }, [user?.id, loadNotes]);

  const createNote = async () => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập");
      return;
    }

    const markdown = content.trim();
    if (!markdown) {
      toast.error("Nội dung không được để trống");
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: bookId.trim(),
          chapter,
          verse,
          title: title.trim() || null,
          content: markdown,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể tạo ghi chú");
      }

      toast.success("Tạo ghi chú thành công");
      setTitle("");
      setContent("");
      await loadNotes();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo ghi chú");
    } finally {
      setSubmitting(false);
    }
  };

  const startEditNote = (note: NoteView) => {
    setEditingNoteId(note.id);
    setNoteDrafts((prev) => ({
      ...prev,
      [note.id]: {
        title: note.title,
        content: note.content,
        bookId: note.bookId,
        chapter: note.chapter,
        verse: note.verse,
      },
    }));
  };

  const saveNote = async (noteId: string) => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập");
      return;
    }

    const draft = noteDrafts[noteId];
    if (!draft) return;

    const markdown = draft.content.trim();
    if (!markdown) {
      toast.error("Nội dung không được để trống");
      return;
    }

    try {
      setWorkingNoteId(noteId);
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title.trim() || null,
          content: markdown,
          bookId: draft.bookId,
          chapter: draft.chapter,
          verse: draft.verse,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể cập nhật ghi chú");
      }

      toast.success("Cập nhật ghi chú thành công");
      setEditingNoteId(null);
      await loadNotes();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật ghi chú");
    } finally {
      setWorkingNoteId(null);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!user?.id) {
      toast.error("Vui lòng đăng nhập");
      return;
    }

    const confirmed = window.confirm("Xóa ghi chú này?");
    if (!confirmed) return;

    try {
      setWorkingNoteId(noteId);
      const response = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể xóa ghi chú");
      }

      toast.success("Xóa ghi chú thành công");
      setEditingNoteId((prev) => (prev === noteId ? null : prev));
      await loadNotes();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa ghi chú");
    } finally {
      setWorkingNoteId(null);
    }
  };

  if (!user) {
    return <div className="p-4">Vui lòng đăng nhập để xem ghi chú.</div>;
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      <h1 className="text-2xl font-bold">Ghi chú Lời Chúa</h1>

      <div className="space-y-3 rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <input
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
            placeholder="Book ID"
          />
          <input
            type="number"
            value={chapter}
            onChange={(e) => setChapter(Number(e.target.value || 1))}
            className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
            placeholder="Chapter"
          />
          <input
            type="number"
            value={verse}
            onChange={(e) => setVerse(Number(e.target.value || 1))}
            className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
            placeholder="Verse"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
            placeholder="Title"
          />
        </div>

        <MarkdownRichEditor value={content} onChange={setContent} placeholder="Write note..." minHeightClassName="min-h-[180px]" />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={createNote}
            disabled={submitting}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save note"}
          </button>
        </div>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => {
            const isEditing = editingNoteId === note.id;
            const draft = noteDrafts[note.id];

            return (
              <div key={note.id} className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-semibold">{note.title}</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded border border-outline-variant/30 px-2 py-1 text-xs"
                      onClick={() => startEditNote(note)}
                      disabled={workingNoteId === note.id}
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs text-red-600"
                      onClick={() => deleteNote(note.id)}
                      disabled={workingNoteId === note.id}
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                </div>

                {isEditing && draft ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                      <input
                        value={draft.bookId}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [note.id]: { ...prev[note.id], bookId: e.target.value },
                          }))
                        }
                        className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
                        placeholder="Book ID"
                      />
                      <input
                        type="number"
                        value={draft.chapter}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [note.id]: { ...prev[note.id], chapter: Number(e.target.value || 1) },
                          }))
                        }
                        className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
                        placeholder="Chapter"
                      />
                      <input
                        type="number"
                        value={draft.verse}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [note.id]: { ...prev[note.id], verse: Number(e.target.value || 1) },
                          }))
                        }
                        className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
                        placeholder="Verse"
                      />
                      <input
                        value={draft.title}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [note.id]: { ...prev[note.id], title: e.target.value },
                          }))
                        }
                        className="rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm"
                        placeholder="Title"
                      />
                    </div>

                    <MarkdownRichEditor
                      value={draft.content}
                      onChange={(next) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [note.id]: { ...prev[note.id], content: next },
                        }))
                      }
                      placeholder="Viết ghi chú..."
                      minHeightClassName="min-h-[160px]"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-outline-variant/30 px-3 py-1.5 text-xs"
                        onClick={() => setEditingNoteId(null)}
                        disabled={workingNoteId === note.id}
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                        onClick={() => saveNote(note.id)}
                        disabled={workingNoteId === note.id}
                      >
                        {workingNoteId === note.id ? "Đang lưu..." : "Lưu"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-on-surface-variant">
                      {note.bookId} {note.chapter}:{note.verse}
                    </p>
                    <div className="mt-3 space-y-2 text-on-surface" dangerouslySetInnerHTML={{ __html: markdownToHtml(note.content) }} />
                  </>
                )}
              </div>
            );
          })}
          {notes.length === 0 && <div>Chưa có ghi chú nào.</div>}
        </div>
      )}
    </div>
  );
}
