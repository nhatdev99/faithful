"use client";

import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import { VerseCollection } from "@/types/verse-collection";
import { getCollections } from "@/services/verse-collection-service";

export default function VerseCollectionsPage() {
  const { user } = useSession();
  const [collections, setCollections] = useState<VerseCollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadCollections();
    }
  }, [user]);

  const loadCollections = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getCollections(user.id);
    setCollections(data);
    setLoading(false);
  };

  if (!user) {
    return <div>Please sign in to view collections.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Verse Collections</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {collections.map((item) => (
            <div key={item.id} className="border p-4 rounded">
              <p className="font-semibold">{item.collectionName}</p>
              <p className="text-sm text-gray-600">
                {item.bookId} {item.chapter}:{item.verse}
              </p>
              <p className="mt-2 italic">"{item.text}"</p>
              {item.tags && item.tags.length > 0 && (
                <div className="mt-2">
                  {item.tags.map((tag) => (
                    <span key={tag} className="bg-gray-200 px-2 py-1 rounded text-sm mr-1">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {collections.length === 0 && <div>No collections yet.</div>}
        </div>
      )}
    </div>
  );
}