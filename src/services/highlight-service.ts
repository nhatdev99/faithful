// Highlight service – Phase 5 (API implementation)
import { Highlight } from "@/types/highlight";

const API_BASE = "/api/highlights";

/** Load all highlights for a given user */
export async function getHighlights(userId: string): Promise<Highlight[]> {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      console.error("Failed to fetch highlights:", response.statusText);
      return [];
    }
    const highlights: Highlight[] = await response.json();
    return highlights;
  } catch (error) {
    console.error("Error fetching highlights:", error);
    return [];
  }
}

/** Add a new highlight */
export async function addHighlight(highlight: Omit<Highlight, "id" | "createdAt">): Promise<Highlight | null> {
  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(highlight),
    });
    if (!response.ok) {
      console.error("Failed to add highlight:", response.statusText);
      return null;
    }
    const newHighlight: Highlight = await response.json();
    return newHighlight;
  } catch (error) {
    console.error("Error adding highlight:", error);
    return null;
  }
}

/** Remove highlight by id */
export async function removeHighlight(id: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      console.error("Failed to remove highlight:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error removing highlight:", error);
    return false;
  }
}

/** Clear all highlights for a user */
export async function clearHighlights(userId: string): Promise<boolean> {
  try {
    // Get all highlights and delete them one by one
    const highlights = await getHighlights(userId);
    const deletePromises = highlights.map(h => removeHighlight(h.id));
    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error("Error clearing highlights:", error);
    return false;
  }
}
