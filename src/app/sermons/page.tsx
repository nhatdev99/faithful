"use client";

import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import { Sermon } from "@/types/sermon";
import { getSermons } from "@/services/sermon-service";

export default function SermonsPage() {
  const { user } = useSession();
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadSermons();
    }
  }, [user]);

  const loadSermons = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getSermons(user.id);
    setSermons(data);
    setLoading(false);
  };

  if (!user) {
    return <div>Please sign in to view sermons.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Sermons</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {sermons.map((sermon) => (
            <div key={sermon.id} className="border p-4 rounded">
              <h2 className="font-semibold">{sermon.title}</h2>
              <p className="text-sm text-gray-600">{sermon.description}</p>
              <p className="mt-2">{sermon.content.substring(0, 200)}...</p>
            </div>
          ))}
          {sermons.length === 0 && <div>No sermons yet.</div>}
        </div>
      )}
    </div>
  );
}