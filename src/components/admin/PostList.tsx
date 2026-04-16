"use client";

import { useEffect, useState } from "react";
import { 
  FileText, 
  Trash2, 
  User as UserIcon,
  Loader2,
  Calendar,
  ExternalLink,
  MessageSquare,
  Heart
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  likes: number;
  created_at: string;
  author: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
}

export function PostList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/admin/posts");
      const json = await res.json();
      if (json.data) {
        setPosts(json.data);
      }
    } catch (error) {
      toast.error("Không thể tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const deletePost = async (postId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài viết này không? Thao tác này không thể hoàn tác.")) {
      return;
    }

    setDeletingId(postId);
    try {
      const res = await fetch(`/api/admin/posts?postId=${postId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Đã xóa bài viết thành công");
        setPosts(posts.filter(p => p.id !== postId));
      } else {
        const json = await res.json();
        toast.error(json.error || "Không thể xóa bài viết");
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi khi xóa");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {posts.map((post) => (
        <article 
          key={post.id} 
          className="flex flex-col rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm transition-all hover:shadow-md"
        >
          {post.image_url && (
            <div className="relative h-44 w-full overflow-hidden rounded-t-2xl">
              <Image 
                src={post.image_url} 
                alt="Post" 
                fill 
                className="object-cover transition-transform hover:scale-105" 
              />
            </div>
          )}
          
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-4 flex items-center gap-3">
              {post.author?.image ? (
                <Image src={post.author.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserIcon size={14} />
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-sm font-bold text-primary">{post.author?.name || "N/A"}</span>
                <span className="flex items-center gap-1 text-[10px] text-on-surface-variant/70">
                  <Calendar size={10} />
                  {new Date(post.created_at).toLocaleDateString("vi-VN")}
                </span>
              </div>
            </div>

            <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-on-surface-variant">
              {post.content}
            </p>

            <div className="flex items-center justify-between border-t border-outline-variant/10 pt-4">
              <div className="flex items-center gap-3 text-xs text-on-surface-variant/60">
                <span className="flex items-center gap-1">
                  <Heart size={14} className="text-secondary" />
                  {post.likes}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => deletePost(post.id)}
                  disabled={deletingId === post.id}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-destructive/10 text-destructive transition-colors hover:bg-destructive hover:text-on-primary disabled:opacity-50"
                  title="Xóa bài viết"
                >
                  {deletingId === post.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          </div>
        </article>
      ))}

      {posts.length === 0 && (
        <div className="col-span-full py-20 text-center text-on-surface-variant">
          Chưa có bài viết cộng đồng nào.
        </div>
      )}
    </div>
  );
}
