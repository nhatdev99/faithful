import { requireAdmin } from "@/actions/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Đảm bảo chỉ Admin mới được truy cập vào cấp độ này
  const user = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-surface w-full">
      <AdminSidebar />
      <main className="flex-1 transition-all md:ml-64">
        <div className="mx-auto min-h-screen max-w-7xl p-6 lg:p-10">
          <header className="mb-10 flex items-center justify-between">
            <div>
              <h1 className="text-sm font-bold uppercase tracking-[0.2em] text-secondary">Hệ thống quản trị</h1>
              <p className="mt-1 text-2xl font-headline font-bold text-primary">Chào mừng trở lại, {user.name}!</p>
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
