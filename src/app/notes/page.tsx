"use client";

import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import { Note } from "@/types/note";
import { getNotes } from "@/services/note-service";

export default function NotesPage() {
  const { user } = useSession();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadNotes();
    }
  }, [user]);

  const loadNotes = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getNotes(user.id);
    setNotes(data);
    setLoading(false);
  };

  if (!user) {
    return <div>Please sign in to view notes.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Notes</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div key={note.id} className="border p-4 rounded">
              <h2 className="font-semibold">{note.title || "Untitled"}</h2>
              <p className="text-sm text-gray-600">
                {note.bookId} {note.chapter}:{note.verse}
              </p>
              <p className="mt-2">{note.content}</p>
            </div>
          ))}
          {notes.length === 0 && <div>No notes yet.</div>}
        </div>
      )}
    </div>
  );
}