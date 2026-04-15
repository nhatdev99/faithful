"use client";

import { useAuth } from "@/components/AuthProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LogOut,
  User as UserIcon,
  Settings,
  Heart,
  Bookmark,
  ShieldCheck
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function UserMenu() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Đã đăng xuất thành công");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error("Lỗi khi đăng xuất");
    }
  };

  const name = profile?.name || user.user_metadata?.full_name || "Người dùng";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="outline-none group">
        <div className="flex items-center gap-2 p-1 pl-2 pr-1 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
          <span className="text-sm font-medium text-secondary hidden md:block">
            {name}
          </span>
          <Avatar className="h-8 w-8 border border-primary/20 group-hover:border-primary/50 transition-colors">
            <AvatarImage src={profile?.image || user.user_metadata?.picture || ""} />
            <AvatarFallback className="bg-primary/20 text-primary text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 mt-2 bg-background/80 backdrop-blur-xl border-white/10 text-secondary" align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{name}</p>
            <p className="text-xs leading-none text-white/50">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem
          className="cursor-pointer hover:bg-white/10 flex items-center gap-2"
          onClick={() => router.push("/profile")}
        >
          <UserIcon className="h-4 w-4 text-primary" />
          <span>Hồ sơ của tôi</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer hover:bg-white/10 flex items-center gap-2"
          onClick={() => router.push("/favorites")}
        >
          <Heart className="h-4 w-4 text-red-400" />
          <span>Yêu thích</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer hover:bg-white/10 flex items-center gap-2"
          onClick={() => router.push("/bookmarks")}
        >
          <Bookmark className="h-4 w-4 text-blue-400" />
          <span>Đánh dấu</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem
          className="cursor-pointer hover:bg-white/10 flex items-center gap-2"
          onClick={() => router.push("/settings")}
        >
          <Settings className="h-4 w-4" />
          <span>Cài đặt</span>
        </DropdownMenuItem>
        {/* {profile?.role === "ADMIN" && (
          <DropdownMenuItem 
            className="cursor-pointer hover:bg-white/10 flex items-center gap-2 text-yellow-500"
            onClick={() => router.push("/admin")}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Quản trị viên</span>
          </DropdownMenuItem>
        )} */}
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem
          className="cursor-pointer text-red-400 hover:bg-red-500/10 hover:text-red-400 flex items-center gap-2"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
