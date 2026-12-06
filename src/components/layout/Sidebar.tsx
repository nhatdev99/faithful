'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Users, Music, User, Home, Bookmark, LogIn, LayoutDashboard, ScrollText } from 'lucide-react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSession } from '@/components/AuthProvider';
import { useEffect, useState } from 'react';
import { FaithfulLogo } from '@/components/ui/FaithfulLogo';
import supabase from '@/lib/supabase';

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { name: 'Trang chủ', href: '/app', icon: Home },
  { name: 'Kinh Thánh', href: '/bible', icon: BookOpen },
  { name: 'Thánh ca', href: '/hymns', icon: Music },
  { name: 'Bài giảng', href: '/sermons', icon: ScrollText },
  { name: 'Cộng đồng', href: '/community', icon: Users },
];

const authNavItems: NavItem[] = [
  { name: 'Ghi chú', href: '/notes', icon: Bookmark },
  { name: 'Hồ sơ', href: '/profile', icon: User },
];

const adminNavItems: NavItem[] = [
  { name: 'Quản trị', href: '/admin', icon: LayoutDashboard },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useSession();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!supabase?.auth) return;
      const { data } = await supabase.auth.getUser();
      if (data.user?.role === "admin") {
        setIsAdmin(true);
      }
    };
    checkAdmin();
  }, [user]);

  const renderNavItem = (item: NavItem) => {
    const isActive =
      pathname === item.href ||
      (item.href !== '/app' && item.href !== '/' && pathname.startsWith(item.href));
    return (
      <Link key={item.name} href={item.href} className="block">
        <div
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group',
            isActive ? 'bg-secondary text-on-secondary' : 'text-on-surface hover:bg-surface-container-high'
          )}
        >
          <item.icon
            size={20}
            className={cn(
              isActive ? 'text-on-secondary' : 'text-on-surface-variant group-hover:text-on-surface',
              'transition-colors'
            )}
          />
          <span className="font-medium text-sm">{item.name}</span>
        </div>
      </Link>
    );
  };

  return (
    <nav className="w-64 bg-surface hidden md:flex flex-col border-r border-outline-variant/30 h-screen sticky top-0">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 group">
          <FaithfulLogo size={38} className="shrink-0 transition-transform group-hover:scale-105" />
          <div>
            <h1 className="text-2xl font-bold font-headline text-primary tracking-tight group-hover:text-secondary transition-colors">
              Trung Tín
            </h1>
            <p className="text-xs text-on-surface-variant font-body">
              Faithful • Trang giới thiệu
            </p>
          </div>
        </Link>

        {user?.email && (
          <div className="mt-4 p-3 bg-primary/5 border border-primary/10 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-secondary font-bold mb-1">Thành viên</p>
            <p className="text-sm font-medium text-primary truncate">{user.user_metadata?.full_name || user.email}</p>
          </div>
        )}
      </div>

      <div className="flex-1 px-4 py-2 space-y-6 overflow-y-auto">
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 opacity-50">Khám phá</p>
          {navItems.map(renderNavItem)}
        </div>

        {user ? (
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 opacity-50">Cá nhân</p>
            {authNavItems.map(renderNavItem)}
          </div>
        ) : (
          <div className="px-2">
            <Link
              href="/login"
              className="flex items-center gap-3 px-3 py-3 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all group"
            >
              <LogIn size={20} />
              <span className="font-bold text-sm">Đăng nhập ngay</span>
            </Link>
          </div>
        )}

        {isAdmin && (
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 opacity-50">Quản trị</p>
            {adminNavItems.map(renderNavItem)}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-outline-variant/30">
        <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20">
          <h3 className="font-headline font-bold text-on-surface text-sm mb-1">Đóng góp</h3>
          <p className="text-xs text-on-surface-variant mb-3">Hỗ trợ dự án Trung Tín để phát triển thêm tính năng.</p>
          <Link
            href="/donate"
            className="block w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm text-center"
          >
            Tìm hiểu
          </Link>
        </div>
      </div>
    </nav>
  );
}
