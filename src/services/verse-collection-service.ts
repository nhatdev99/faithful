// VerseCollection (Câu Gốc) service – Phase 6 (API implementation)
import { VerseCollection } from "@/types/verse-collection";

const API_BASE = "/api/verse-collections";

/** Load all collections for a given user */
export async function getCollections(userId: string): Promise<VerseCollection[]> {
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      console.error("Failed to fetch collections:", response.statusText);
      return [];
    }
    const collections: VerseCollection[] = await response.json();
    return collections;
  } catch (error) {
    console.error("Error fetching collections:", error);
    return [];
  }
}

/** Add a verse to collection */
export async function addToCollection(item: Omit<VerseCollection, "id" | "createdAt">): Promise<VerseCollection | null> {
  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (!response.ok) {
      console.error("Failed to add to collection:", response.statusText);
      return null;
    }
    const newItem: VerseCollection = await response.json();
    return newItem;
  } catch (error) {
    console.error("Error adding to collection:", error);
    return null;
  }
}

/** Remove an item */
export async function removeFromCollection(id: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      console.error("Failed to remove from collection:", response.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error removing from collection:", error);
    return false;
  }
}

/** Toggle pinned status */
export async function togglePinned(id: string): Promise<boolean> {
  try {
    // First get the current item
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      console.error("Failed to fetch item for toggle:", response.statusText);
      return false;
    }
    const item: VerseCollection = await response.json();
    
    // Update with toggled pinned
    const updateResponse = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !item.pinned }),
    });
    
    if (!updateResponse.ok) {
      console.error("Failed to toggle pinned:", updateResponse.statusText);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error toggling pinned:", error);
    return false;
  }
}

/** Get pinned items first */
export async function getPinnedCollections(userId: string): Promise<VerseCollection[]> {
  const items = await getCollections(userId);
  return items.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
}

/** Clear all collections for a user */
export async function clearCollections(userId: string): Promise<boolean> {
  try {
    // Get all collections and delete them one by one
    const collections = await getCollections(userId);
    const deletePromises = collections.map(c => removeFromCollection(c.id));
    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error("Error clearing collections:", error);
    return false;
  }
}