export const dynamic = "force-dynamic";
import { PostList } from "@/components/admin/PostList";
import { requireAdmin } from "@/actions/auth";

export default async function AdminPostsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-headline font-bold text-primary">Quản lý bài viết</h2>
        <p className="text-sm text-on-surface-variant">Giám sát và quản lý các bài viết trên cộng đồng Trung Tín.</p>
      </div>
      
      <PostList />
    </div>
  );
}
