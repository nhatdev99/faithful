"use client";

import { useEffect, useState } from "react";
import { 
  Search, 
  MoreVertical, 
  Shield, 
  User as UserIcon,
  Loader2,
  CheckCircle2,
  XCircle,
  Mail
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface User {
  id: string;
  email: string;
  name: string;
  image: string | null;
  role: string;
  created_at: string;
}

export function UserTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const json = await res.json();
      if (json.data) {
        setUsers(json.data);
      }
    } catch (error) {
      toast.error("Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });

      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || "Đã cập nhật quyền hạn");
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      } else {
        toast.error(json.error || "Không thể cập nhật quyền hạn");
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant/50" />
        <input
          type="text"
          placeholder="Tìm kiếm theo tên hoặc email..."
          className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/20"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-low text-xs font-bold uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-6 py-4">Người dùng</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Ngày tham gia</th>
              <th className="px-6 py-4">Quyền hạn</th>
              <th className="px-6 py-4 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/10">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-primary/5">
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center gap-3">
                    {user.image ? (
                      <Image src={user.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full border border-outline-variant/20" />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <UserIcon size={14} />
                      </div>
                    )}
                    <span className="font-medium text-primary">{user.name || "N/A"}</span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-secondary/50" />
                    {user.email}
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-on-surface-variant">
                  {new Date(user.created_at).toLocaleDateString("vi-VN")}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase",
                    user.role === "admin" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
                  )}>
                    {user.role === "admin" && <Shield size={10} />}
                    {user.role}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center">
                  <button
                    onClick={() => toggleRole(user.id, user.role)}
                    disabled={updatingId === user.id}
                    className={cn(
                      "rounded-lg px-4 py-2 text-xs font-bold transition-all disabled:opacity-50",
                      user.role === "admin" 
                        ? "border border-secondary/20 text-secondary hover:bg-secondary/10"
                        : "bg-primary text-on-primary shadow-sm hover:opacity-90"
                    )}
                  >
                    {updatingId === user.id ? "..." : (user.role === "admin" ? "Hạ quyền" : "Cấp Admin")}
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-on-surface-variant">
                  {searchQuery ? "Không tìm thấy người dùng nào." : "Chưa có người dùng nào."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
