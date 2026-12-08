'use client';

import { Search, Bell, LogIn, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { SearchDialog } from '@/components/bible/SearchDialog';
import { UserMenu } from '@/components/auth/UserMenu';
import { useSession } from '@/components/AuthProvider';
import { FaithfulLogo } from '@/components/ui/FaithfulLogo';
import Link from 'next/link';

export function TopHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, status } = useSession();

  return (
    <header className="sticky top-0 bg-background/80 backdrop-blur-md border-b border-outline-variant/30 z-40 px-4 py-3 flex items-center justify-between">
      <div className="md:hidden">
        <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold font-headline text-primary hover:text-secondary transition-colors">
          <FaithfulLogo size={30} className="shrink-0" />
          <span>Trung Tín</span>
        </Link>
      </div>

      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <button
          onClick={() => setSearchOpen(true)}
          className="w-full flex items-center gap-3 bg-surface-container px-4 py-2 rounded-full transition-all hover:bg-surface-container-high border border-transparent hover:border-outline-variant/20 outline-none"
        >
          <Search size={18} className="text-on-surface-variant" />
          <span className="text-on-surface-variant/70 text-sm font-body">Tìm kiếm Kinh Thánh...</span>
          <div className="ml-auto px-1.5 py-0.5 rounded border border-outline-variant/30 text-[10px] text-on-surface-variant font-mono">
            ⌘K
          </div>
        </button>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
        <a
          href="/app?mode=mobile"
          title="Mở giao diện Mobile Offline (SQLite cục bộ)"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-secondary/35 bg-surface-container-low text-primary text-xs font-bold hover:bg-surface-container transition-colors"
        >
          <Smartphone size={14} className="text-secondary shrink-0" />
          <span className="hidden sm:inline">Bản Mobile</span>
        </a>
        <button
          onClick={() => setSearchOpen(true)}
          className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-colors md:hidden"
        >
          <Search size={20} />
        </button>
        <button className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full border border-background"></span>
        </button>

        {status === 'loading' ? (
          <div className="h-8 w-8 rounded-full bg-white/5 animate-pulse" />
        ) : user ? (
          <UserMenu />
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-full hover:bg-primary transition-all shadow-lg shadow-primary/20"
          >
            <LogIn size={16} />
            <span className="hidden sm:inline">Đăng nhập</span>
          </Link>
        )}
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
