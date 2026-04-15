"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart, Lock, MessageSquare, Pencil, Share2, Trash2, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "@/components/AuthProvider";
import { toast } from "sonner";
import { markdownToHtml } from "@/lib/markdown";
import { MarkdownComposer } from "@/components/community/MarkdownComposer";
import { COMMUNITY_POLICIES } from "@/app/comunity_policies";

type CommunityDetail = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  icon: string;
  coverImageUrl: string | null;
  creatorId: string;
  isPublic: boolean;
  createdAt: string;
  memberCount: number;
  joinedByMe: boolean;
};

type PostComment = {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
};

type Post = {
  id: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  communityId: string | null;
  communityName: string | null;
  communityIsPublic: boolean | null;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  likedByMe: boolean;
  sharedByMe: boolean;
  comments: PostComment[];
};

const GROUP_ICONS = [
  "groups",
  "auto_stories",
  "diversity_1",
  "favorite",
  "church",
  "music_note",
  "school",
  "volunteer_activism",
];

export default function CommunityDetailPage() {
  const params = useParams<{ id: string }>();
  const communityId = params.id;
  const router = useRouter();

  const { user } = useSession();

  const [community, setCommunity] = useState<CommunityDetail | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingPostId, setWorkingPostId] = useState<string | null>(null);

  const [newPostContent, setNewPostContent] = useState("");
  const [newPostImageUrl, setNewPostImageUrl] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentEditDrafts, setCommentEditDrafts] = useState<Record<string, string>>({});
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postDrafts, setPostDrafts] = useState<Record<string, { content: string; imageUrl: string }>>({});

  const [editing, setEditing] = useState(false);
  const [savingCommunity, setSavingCommunity] = useState(false);
  const [deletingCommunity, setDeletingCommunity] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editVisibility, setEditVisibility] = useState<"public" | "private">("public");
  const [editIcon, setEditIcon] = useState("groups");
  const [editCoverImageUrl, setEditCoverImageUrl] = useState("");

  const canPost = useMemo(() => !!user && !!community?.joinedByMe, [community?.joinedByMe, user]);
  const isOwner = useMemo(() => !!user && user.id === community?.creatorId, [community?.creatorId, user]);

  const loadCommunity = useCallback(async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}`, { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Không thể tải cộng đồng này");
      }

      setCommunity(data as CommunityDetail);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải cộng đồng này");
      setCommunity(null);
    }
  }, [communityId]);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts?communityId=${communityId}`, { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Không thể tải bài viết");
      }

      setPosts(data as Post[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải bài viết");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    void loadCommunity();
    void loadPosts();
  }, [loadCommunity, loadPosts]);

  useEffect(() => {
    if (!community) return;

    setEditName(community.name || "");
    setEditDescription(community.description || "");
    setEditVisibility(community.isPublic ? "public" : "private");
    setEditIcon(community.icon || "groups");
    setEditCoverImageUrl(community.coverImageUrl || "");
  }, [community]);

  const joinCommunity = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    const accepted = window.confirm(`Community policies:\n\n- ${COMMUNITY_POLICIES.join("\n- ")}`);
    if (!accepted) return;

    try {
      const response = await fetch(`/api/communities/${communityId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acceptedPolicy: true }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể tham gia nhóm này");
      }

      toast.success("Đã tham gia cộng đồng");
      await loadCommunity();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tham gia nhóm này");
    }
  };

  const saveCommunity = async () => {
    if (!isOwner || !community) {
      toast.error("Chỉ có người tạo mới có thể chỉnh sửa nhóm này");
      return;
    }

    if (!editName.trim()) {
      toast.error("Tên nhóm là bắt buộc");
      return;
    }

    try {
      setSavingCommunity(true);
      const response = await fetch(`/api/communities/${communityId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
          visibility: editVisibility,
          icon: editIcon,
          coverImageUrl: editCoverImageUrl.trim() || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể cập nhật nhóm này");
      }

      setCommunity(data as CommunityDetail);
      setEditing(false);
      toast.success("Nhóm đã được cập nhật");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật nhóm này");
    } finally {
      setSavingCommunity(false);
    }
  };

  const deleteCommunity = async () => {
    if (!isOwner || !community) {
      toast.error("Chỉ có người tạo mới có thể xóa nhóm này");
      return;
    }

    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa nhóm này không? Hành động này không thể hoàn tác. Thành viên nhóm sẽ bị loại bỏ, và các bài viết hiện có sẽ trở thành bài viết công khai mà không còn liên kết với nhóm."
    );
    if (!confirmed) return;

    try {
      setDeletingCommunity(true);
      const response = await fetch(`/api/communities/${communityId}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Không thể xóa nhóm này");
      }

      toast.success("Nhóm đã được xóa");
      router.replace("/community");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa nhóm này");
    } finally {
      setDeletingCommunity(false);
    }
  };

  const createPost = async () => {
    if (!canPost) {
      toast.error("Vui lòng tham gia cộng đồng để có thể đăng bài viết");
      return;
    }

    const content = newPostContent.trim();
    if (!content) {
      toast.error("Nội dung bài viết là bắt buộc");
      return;
    }

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, imageUrl: newPostImageUrl.trim() || null, communityId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể tạo bài viết");

      setNewPostContent("");
      setNewPostImageUrl("");
      toast.success("Bài viết đã được tạo");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo bài viết");
    }
  };

  const startEditPost = (post: Post) => {
    setEditingPostId(post.id);
    setPostDrafts((prev) => ({
      ...prev,
      [post.id]: { content: post.content, imageUrl: post.imageUrl || "" },
    }));
  };

  const savePost = async (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập trước");
      return;
    }

    const content = (postDrafts[postId]?.content || "").trim();
    const imageUrl = (postDrafts[postId]?.imageUrl || "").trim();
    if (!content) {
      toast.error("Nội dung bài viết là bắt buộc");
      return;
    }

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, imageUrl: imageUrl || null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể cập nhật bài viết này");
      setEditingPostId(null);
      toast.success("Bài viết đã được cập nhật");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật bài viết này");
    } finally {
      setWorkingPostId(null);
    }
  };

  const deletePost = async (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập trước");
      return;
    }

    const confirmed = window.confirm("Xóa bài viết này? Hành động này không thể hoàn tác.");
    if (!confirmed) return;

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể xóa bài viết này");
      setEditingPostId((current) => (current === postId ? null : current));
      toast.success("Bài viết đã được xóa");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa bài viết này");
    } finally {
      setWorkingPostId(null);
    }
  };

  const toggleLike = async (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập trước");
      return;
    }

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể thích bài viết này");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể thích bài viết này");
    } finally {
      setWorkingPostId(null);
    }
  };

  const sharePost = async (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập trước");
      return;
    }

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Chia sẻ từ Cộng đồng" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể chia sẻ bài viết này");
      toast.success("Đã chia sẻ lên hồ sơ của bạn");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể chia sẻ bài viết này");
    } finally {
      setWorkingPostId(null);
    }
  };

  const submitComment = async (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    const content = (commentDrafts[postId] || "").trim();
    if (!content) return;

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể bình luận");

      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể bình luận");
    } finally {
      setWorkingPostId(null);
    }
  };

  const startEditComment = (commentId: string, content: string) => {
    setEditingCommentId(commentId);
    setCommentEditDrafts((prev) => ({ ...prev, [commentId]: content }));
  };

  const saveComment = async (postId: string, commentId: string) => {
    if (!user) {
      toast.error("Vui long dang nhap truoc");
      return;
    }

    const content = (commentEditDrafts[commentId] || "").trim();
    if (!content) {
      toast.error("Noi dung binh luan la bat buoc");
      return;
    }

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Khong the cap nhat binh luan");

      setEditingCommentId(null);
      toast.success("Da cap nhat binh luan");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Khong the cap nhat binh luan");
    } finally {
      setWorkingPostId(null);
    }
  };

  const deleteComment = async (postId: string, commentId: string) => {
    if (!user) {
      toast.error("Vui long dang nhap truoc");
      return;
    }

    const confirmed = window.confirm("Xoa binh luan nay?");
    if (!confirmed) return;

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Khong the xoa binh luan");

      setEditingCommentId((current) => (current === commentId ? null : current));
      toast.success("Da xoa binh luan");
      await loadPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Khong the xoa binh luan");
    } finally {
      setWorkingPostId(null);
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-24">
      <section className="relative h-[360px] w-full overflow-hidden md:h-[420px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('${
              community?.coverImageUrl ||
              "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1600&auto=format&fit=crop"
            }')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/40 to-primary/80" />

        <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-6 pb-10 md:px-8">
          <Link href="/community" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-surface-container-low hover:text-white">
            <ArrowLeft size={16} />
            Quay lại trang cộng đồng
          </Link>

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                <span className="material-symbols-outlined text-sm">{community?.icon || "groups"}</span>
                {community?.isPublic ? "Public Group" : "Private Group"}
              </div>
              <h1 className="font-headline text-4xl font-bold tracking-tight text-surface-container-lowest md:text-5xl">{community?.name || "Community"}</h1>
              <p className="max-w-2xl text-surface-variant">{community?.description || "No description"}</p>
            </div>

            <div className="flex items-center gap-4 text-surface-container-lowest">
              <div className="text-center">
                <span className="block text-2xl font-bold">{community?.memberCount || 0}</span>
                <span className="text-[10px] uppercase tracking-widest opacity-80">Thành viên</span>
              </div>

              {isOwner ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground"
                  >
                    <Pencil size={14} />
                    {editing ? "Huỷ chỉnh sửa" : "Chỉnh sửa nhóm"}
                  </button>
                  <button
                    type="button"
                    onClick={deleteCommunity}
                    disabled={deletingCommunity}
                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    <Trash2 size={14} />
                    {deletingCommunity ? "Đang xóa..." : "Xóa nhóm"}
                  </button>
                </div>
              ) : community && !community.joinedByMe ? (
                <button type="button" onClick={joinCommunity} className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-2 font-semibold text-secondary-foreground">
                  {community.isPublic ? <Users size={16} /> : <Lock size={16} />}
                  {community.isPublic ? "Tham gia nhóm" : "Yêu cầu truy cập"}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-10 md:px-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {isOwner && editing ? (
            <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 shadow-sm">
              <h2 className="font-headline text-2xl font-bold text-primary">Chỉnh sửa nhóm</h2>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-on-surface">Tên nhóm</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Example: Friday Bible Study"
                    className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-on-surface">Mô tả</label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={4}
                    placeholder="Group mission and activities..."
                    className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-on-surface">Hiển thị</label>
                    <select
                      value={editVisibility}
                      onChange={(e) => setEditVisibility(e.target.value as "public" | "private")}
                      className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                    >
                      <option value="public">Công <kbd></kbd></option>
                      <option value="private">Riêng tư</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-on-surface">Ảnh bìa (liên kết)</label>
                    <input
                      value={editCoverImageUrl}
                      onChange={(e) => setEditCoverImageUrl(e.target.value)}
                      placeholder="https://example.com/cover.jpg"
                      className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-on-surface">Biểu tượng nhóm</label>
                  <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
                    {GROUP_ICONS.map((iconName) => (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setEditIcon(iconName)}
                        className={`flex h-11 items-center justify-center rounded-lg border ${editIcon === iconName ? "border-secondary bg-secondary/10 text-secondary" : "border-outline-variant/40 text-on-surface-variant"}`}
                      >
                        <span className="material-symbols-outlined text-base">{iconName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-outline-variant px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveCommunity}
                  disabled={savingCommunity}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {savingCommunity ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          ) : null}

          {user ? (
            <MarkdownComposer
              value={newPostContent}
              onChange={setNewPostContent}
              onSubmit={createPost}
              imageUrl={newPostImageUrl}
              onImageUrlChange={setNewPostImageUrl}
              submitLabel="Post to Group"
              placeholder={canPost ? "Write in markdown for this group..." : "Join this group to create posts"}
              disabled={!canPost}
              allowPublicPost={false}
            />
          ) : null}

          {loading ? (
            <div className="rounded-xl bg-surface-container-low p-6 text-sm text-on-surface-variant">Đang tải bài viết...</div>
          ) : posts.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low p-6 text-sm text-on-surface-variant">Chưa có bài viết nào trong nhóm này.</div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="rounded-xl bg-surface-container-lowest p-8 shadow-[0px_12px_32px_rgba(27,29,14,0.05)]">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.user.image || ""} />
                      <AvatarFallback>{post.user.name?.[0] || "U"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-bold text-primary">{post.user.name}</h4>
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">{new Date(post.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  {user?.id === post.user.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="text-xs font-bold text-secondary hover:underline"
                        onClick={() => startEditPost(post)}
                        disabled={workingPostId === post.id}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Pencil size={12} />
                          Sửa
                        </span>
                      </button>
                      <button
                        type="button"
                        className="text-xs font-bold text-red-600 hover:underline"
                        onClick={() => deletePost(post.id)}
                        disabled={workingPostId === post.id}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Trash2 size={12} />
                          Xóa
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {editingPostId === post.id ? (
                  <div className="mb-5 space-y-3">
                    <textarea
                      value={postDrafts[post.id]?.content || ""}
                      onChange={(e) =>
                        setPostDrafts((prev) => ({
                          ...prev,
                          [post.id]: { content: e.target.value, imageUrl: prev[post.id]?.imageUrl || "" },
                        }))
                      }
                      className="min-h-[120px] w-full rounded-lg border border-outline-variant/30 bg-transparent p-3 text-sm outline-none focus:border-secondary"
                    />
                    <input
                      type="url"
                      value={postDrafts[post.id]?.imageUrl || ""}
                      onChange={(e) =>
                        setPostDrafts((prev) => ({
                          ...prev,
                          [post.id]: { content: prev[post.id]?.content || "", imageUrl: e.target.value },
                        }))
                      }
                      placeholder="https://example.com/image.jpg"
                      className="w-full rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-secondary"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold"
                        onClick={() => setEditingPostId(null)}
                        disabled={workingPostId === post.id}
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                        onClick={() => savePost(post.id)}
                        disabled={workingPostId === post.id}
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-5 space-y-2 text-on-surface" dangerouslySetInnerHTML={{ __html: markdownToHtml(post.content) }} />
                    {post.imageUrl ? (
                      <Image
                        src={post.imageUrl}
                        alt="Post attachment"
                        width={1200}
                        height={675}
                        className="mb-5 max-h-[420px] w-full rounded-xl border border-outline-variant/20 object-cover"
                        loading="lazy"
                        unoptimized
                      />
                    ) : null}
                  </>
                )}

                <div className="flex items-center gap-6 border-t border-surface-variant/40 pt-4 text-on-surface-variant">
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    disabled={workingPostId === post.id}
                    className={`flex items-center gap-2 ${post.likedByMe ? "text-red-500" : "hover:text-secondary"}`}
                  >
                    <Heart size={18} fill={post.likedByMe ? "currentColor" : "none"} />
                    <span className="text-xs font-bold">{post.likesCount}</span>
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 hover:text-secondary"
                    onClick={() => {
                      const input = document.getElementById(`comment-${post.id}`) as HTMLInputElement | null;
                      input?.focus();
                    }}
                  >
                    <MessageSquare size={18} />
                    <span className="text-xs font-bold">{post.commentsCount}</span>
                  </button>
                  <button type="button" onClick={() => sharePost(post.id)} disabled={workingPostId === post.id} className="ml-auto hover:text-secondary">
                    <Share2 size={18} />
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="rounded-lg bg-surface-container p-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-primary">{comment.user.name}</span>
                          <span className="ml-2 text-xs text-on-surface-variant">{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        {user?.id === comment.user.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="text-xs font-bold text-secondary hover:underline"
                              onClick={() => startEditComment(comment.id, comment.content)}
                              disabled={workingPostId === post.id}
                            >
                              Sua
                            </button>
                            <button
                              type="button"
                              className="text-xs font-bold text-red-600 hover:underline"
                              onClick={() => deleteComment(post.id, comment.id)}
                              disabled={workingPostId === post.id}
                            >
                              Xoa
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {editingCommentId === comment.id ? (
                        <div className="mt-2 space-y-2">
                          <input
                            value={commentEditDrafts[comment.id] || ""}
                            onChange={(e) => setCommentEditDrafts((prev) => ({ ...prev, [comment.id]: e.target.value }))}
                            className="w-full rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-secondary"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              className="rounded border border-outline-variant px-2 py-1 text-xs"
                              onClick={() => setEditingCommentId(null)}
                              disabled={workingPostId === post.id}
                            >
                              Huy
                            </button>
                            <button
                              type="button"
                              className="rounded bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
                              onClick={() => saveComment(post.id, comment.id)}
                              disabled={workingPostId === post.id}
                            >
                              Luu
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-on-surface">{comment.content}</p>
                      )}
                    </div>
                  ))}
                </div>

                {user ? (
                  <div className="mt-3 flex gap-2">
                    <input
                      id={`comment-${post.id}`}
                      value={commentDrafts[post.id] || ""}
                      onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Write a comment..."
                      className="flex-1 rounded-xl border border-outline-variant/30 bg-surface-container px-3 py-2 text-sm outline-none focus:border-secondary"
                    />
                    <button type="button" onClick={() => submitComment(post.id)} className="rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">
                      Gửi
                    </button>
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>

        <aside className="space-y-8 lg:col-span-4">
          <div className="space-y-4 rounded-xl bg-surface-container-low p-6">
            <h3 className="font-headline text-xl text-primary">Chính sách nhóm</h3>
            <ul className="space-y-2 text-sm text-on-surface-variant">
              {COMMUNITY_POLICIES.map((policy) => (
                <li key={policy}>- {policy}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
            <h3 className="mb-3 font-headline text-xl text-primary">Câu gốc nổi bật</h3>
            <p className="font-headline text-lg italic text-primary">&ldquo;Vì Đức Chúa Trời yêu thế gian, đến nỗi đã ban Con một của Ngài, hầu cho hễ ai tin Con ấy không bị hư mất mà được sự sống đời đời.&rdquo;</p>
            <p className="mt-2 text-right text-sm font-bold text-secondary">- Giăng 3:16</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
