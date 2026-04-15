"use client";

import React from "react";

interface User {
  id: string;
  name: string;
  image?: string;
  bio?: string;
  location?: string;
}

export function ProfileHeader({ user }: { user: User }) {
  const { name, image } = user;
  return (
    <header className="flex items-center gap-4 mb-6">
      <div className="w-14 h-14 rounded-full overflow-hidden bg-surface-container-high">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-primary">{name?.charAt(0)}</div>
        )}
      </div>
      <div>
        <h2 className="text-2xl font-bold text-primary">{name}</h2>
        <p className="text-sm text-on-surface-variant">Profile</p>
      </div>
    </header>
  );
}
