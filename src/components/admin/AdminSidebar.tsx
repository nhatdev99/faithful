"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  ChevronLeft,
  ShieldCheck,
  Home,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/actions/auth";
import { toast } from "sonner";

const menuItems = [
  {
    title: "Thống kê",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Người dùng",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Bài viết",
    href: "/admin/posts",
    icon: FileText,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    const result = await logout();
    if (result?.success) {
      toast.success("Đã đăng xuất khỏi quyền quản trị");
      window.location.href = "/";
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-outline-variant/30 bg-surface-container-lowest transition-transform md:translate-x-0">
      <div className="flex h-full flex-col px-3 py-4">
        <div className="mb-10 flex items-center px-4">
          <ShieldCheck className="mr-3 h-8 w-8 text-primary" />
          <span className="text-xl font-bold tracking-tight text-primary">ADMIN PANEL</span>
        </div>

        <nav className="flex-1 space-y-2 font-medium">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center rounded-xl p-3 text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary",
                  active && "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                )}
              >
                <Icon className={cn("h-5 w-5 transition-colors", active ? "text-primary" : "text-on-surface-variant/70")} />
                <span className="ml-3">{item.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-outline-variant/20 pt-4">
          <Link
            href="/"
            className="flex items-center rounded-xl p-3 text-on-surface-variant transition-all hover:bg-secondary/10 hover:text-secondary"
          >
            <Home className="h-5 w-5" />
            <span className="ml-3">Về trang chủ</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center rounded-xl p-3 text-on-surface-variant transition-all hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-5 w-5" />
            <span className="ml-3">Đăng xuất</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
