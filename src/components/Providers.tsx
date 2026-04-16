"use client";

import { AuthProvider } from "./AuthProvider";
import { Toaster } from "sonner";
import "@/lib/patch-pointer-events";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-center" richColors />
    </AuthProvider>
  );
}
