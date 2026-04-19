export const dynamic = "force-dynamic";
import { UserTable } from "@/components/admin/UserTable";
import { requireAdmin } from "@/actions/auth";

export default async function AdminUsersPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-headline font-bold text-primary">Quản lý người dùng</h2>
        <p className="text-sm text-on-surface-variant">Xem danh sách, tìm kiếm và điều chỉnh quyền hạn của các thành viên.</p>
      </div>
      
      <UserTable />
    </div>
  );
}
