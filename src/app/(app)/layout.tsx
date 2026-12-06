import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHeader } from "@/components/layout/TopHeader";

export default function WebAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-screen overflow-hidden bg-surface font-body">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopHeader />
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
          <footer className="border-t border-outline-variant/20 text-center py-4 pb-20 md:pb-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-on-surface-variant">
              Faithful — Trung Tín • 2026
            </p>
          </footer>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
