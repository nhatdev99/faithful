// Note service – Phase 6 (API implementation)
import { Note } from "@/types/note";

const API_BASE = "/api/notes";

/** Load all notes for a given user */
export async function getNotes(userId: string): Promise<Note[]> {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      console.error("Failed to fetch notes:", response.statusText);
      return [];
    }
    const notes: Note[] = await response.json();
    return notes;
  } catch (error) {
    console.error("Error fetching notes:", error);
    return [];
  }
}

/** Add a new note */
export async function addNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Promise<Note | null> {
  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (!response.ok) {
      console.error("Failed to add note:", response.statusText);
      return null;
    }
    const newNote: Note = await response.json();
    return newNote;
  } catch (error) {
    console.error("Error adding note:", error);
    return null;
  }
}

/** Update an existing note */
export async function updateNote(id: string, updates: Partial<Pick<Note, "title" | "content">>): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      console.error("Failed to update note:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error updating note:", error);
    return false;
  }
}

/** Remove note by id */
export async function removeNote(id: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      console.error("Failed to remove note:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error removing note:", error);
    return false;
  }
}

/** Clear all notes for a user */
export async function clearNotes(userId: string): Promise<boolean> {
  try {
    // Get all notes and delete them one by one
    const notes = await getNotes(userId);
    const deletePromises = notes.map(n => removeNote(n.id));
    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error("Error clearing notes:", error);
    return false;
  }
}