'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Users, Music, Home, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Trang chủ', href: '/app', icon: Home },
  { name: 'Kinh Thánh', href: '/bible', icon: BookOpen },
  { name: 'Thánh ca', href: '/hymns', icon: Music },
  { name: 'Cộng đồng', href: '/community', icon: Users },
  { name: 'Hồ sơ', href: '/profile', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 w-full bg-surface-container px-2 pb-safe pt-2 border-t border-outline-variant/30 z-50">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/app' && item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href} className="flex-1 flex flex-col items-center p-2 group">
              <div
                className={cn(
                  'px-4 py-1 rounded-full transition-colors',
                  isActive ? 'bg-secondary-container/50' : 'group-hover:bg-surface-variant'
                )}
              >
                <item.icon
                  size={24}
                  className={isActive ? 'text-secondary font-bold' : 'text-on-surface-variant'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span
                className={cn(
                  'text-[10px] mt-1 font-medium transition-colors',
                  isActive ? 'text-on-secondary-container' : 'text-on-surface-variant'
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
