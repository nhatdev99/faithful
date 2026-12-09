// Sermon service – Phase 6 (API implementation)
import { Sermon } from "@/types/sermon";

const API_BASE = "/api/sermons";

/** Load all sermons for a given user */
export async function getSermons(userId: string): Promise<Sermon[]> {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      console.error("Failed to fetch sermons:", response.statusText);
      return [];
    }
    const sermons: unknown = await response.json();
    return Array.isArray(sermons) ? (sermons as Sermon[]) : [];
  } catch (error) {
    console.error("Error fetching sermons:", error);
    return [];
  }
}

/** Get sermon by id */
export async function getSermonById(id: string): Promise<Sermon | null> {
  try {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      console.error("Failed to fetch sermon:", response.statusText);
      return null;
    }
    const sermon: Sermon = await response.json();
    return sermon;
  } catch (error) {
    console.error("Error fetching sermon:", error);
    return null;
  }
}

/** Add a new sermon */
export async function addSermon(sermon: Omit<Sermon, "id" | "createdAt" | "updatedAt">): Promise<Sermon | null> {
  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sermon),
    });
    if (!response.ok) {
      console.error("Failed to add sermon:", response.statusText);
      return null;
    }
    const newSermon: Sermon = await response.json();
    return newSermon;
  } catch (error) {
    console.error("Error adding sermon:", error);
    return null;
  }
}

/** Update an existing sermon */
export async function updateSermon(id: string, updates: Partial<Pick<Sermon, "title" | "description" | "content" | "verseReferences" | "tags" | "visibility">>): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      console.error("Failed to update sermon:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error updating sermon:", error);
    return false;
  }
}

/** Remove sermon by id */
export async function removeSermon(id: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      console.error("Failed to remove sermon:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error removing sermon:", error);
    return false;
  }
}

/** Get sermons by tag */
export async function getSermonsByTag(userId: string, tag: string): Promise<Sermon[]> {
  const sermons = await getSermons(userId);
  return sermons.filter((s) => s.tags?.includes(tag));
}

/** Clear all sermons for a user */
export async function clearSermons(userId: string): Promise<boolean> {
  try {
    // Get all sermons and delete them one by one
    const sermons = await getSermons(userId);
    const deletePromises = sermons.map(s => removeSermon(s.id));
    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error("Error clearing sermons:", error);
    return false;
  }
}