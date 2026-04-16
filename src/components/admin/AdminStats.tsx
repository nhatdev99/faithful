"use client";

import { useEffect, useState } from "react";
import { Users, FileText, Globe, Music, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsData {
  users: number;
  posts: number;
  communities: number;
  hymns: number;
}

export function AdminStats() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (json.data) {
          setStats(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const items = [
    {
      label: "Người dùng",
      value: stats?.users || 0,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      label: "Bài viết",
      value: stats?.posts || 0,
      icon: FileText,
      color: "bg-green-500/10 text-green-600",
    },
    {
      label: "Cộng đồng",
      value: stats?.communities || 0,
      icon: Globe,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      label: "Thánh ca",
      value: stats?.hymns || 0,
      icon: Music,
      color: "bg-orange-500/10 text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className={cn("rounded-xl p-3", item.color)}>
                <Icon size={24} />
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-on-surface-variant">{item.label}</p>
                <h3 className="text-3xl font-bold text-primary">{item.value.toLocaleString()}</h3>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
