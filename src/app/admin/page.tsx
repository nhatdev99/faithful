export const dynamic = "force-dynamic";
import { AdminStats } from "@/components/admin/AdminStats";
import { requireAdmin } from "@/actions/auth";

export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-headline font-bold text-primary">Tổng quan hệ thống</h2>
          <p className="text-sm text-on-surface-variant">Thống kê dữ liệu thực tế từ cơ sở dữ liệu.</p>
        </div>
        <AdminStats />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6">
          <h3 className="mb-4 text-lg font-bold text-primary">Thông tin hệ thống</h3>
          <div className="space-y-4">
            <div className="flex justify-between border-b border-outline-variant/10 pb-2">
              <span className="text-on-surface-variant">Phiên bản</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between border-b border-outline-variant/10 pb-2">
              <span className="text-on-surface-variant">Môi trường</span>
              <span className="font-medium text-green-600">Phát triển</span>
            </div>
            <div className="flex justify-between border-b border-outline-variant/10 pb-2">
              <span className="text-on-surface-variant">Cơ sở dữ liệu</span>
              <span className="font-medium">Supabase (PostgreSQL)</span>
            </div>
            <div className="flex justify-between pb-2">
              <span className="text-on-surface-variant">Thời gian hệ thống</span>
              <span className="font-medium">{new Date().toLocaleTimeString()} - {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6 flex flex-col items-center justify-center text-center">
          <div className="mb-4 rounded-full bg-primary/10 p-4">
            <LayoutDashboard className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-primary">Faithful Admin</h3>
          <p className="mt-2 text-sm text-on-surface-variant max-w-xs">
            Chào mừng bạn đến với bảng điều khiển dành cho quản trị viên. Hãy sử dụng thanh điều hướng bên trái để quản lý người dùng và nội dung.
          </p>
        </div>
      </div>
    </div>
  );
}

import { LayoutDashboard } from "lucide-react";
