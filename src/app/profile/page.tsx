"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function ProfilePageClient() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/profile").then(res => res.json()).then(r => {
      if (r?.data) setProfile(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4">Loading profile...</div>;
  if (!profile) return <div className="p-4">No profile data</div>;

  // If user not login, redirect to login page
  if (!profile.user) {
    router.push("/login");
    return null;
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold">{profile.user.name}</h2>
      <p className="text-sm text-on-surface-variant">Profile (real data)</p>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface-container-low p-4 rounded-lg">Streak: {profile.streak.currentStreak} days</div>
        <div className="bg-surface-container-low p-4 rounded-lg">Today: {new Date(profile.chartData[profile.chartData.length - 1]?.day || Date.now()).toDateString()}</div>
      </div>
    </div>
  );
}
