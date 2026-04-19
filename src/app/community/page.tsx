"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Heart, MessageSquare, Pencil, Plus, Share2, ShieldCheck, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "@/components/AuthProvider";
import { toast } from "sonner";
import { markdownToHtml } from "@/lib/markdown";
import { MarkdownComposer } from "@/components/community/MarkdownComposer";
import { COMMUNITY_POLICIES, DEFAULT_INTRO_POSTS } from "@/app/comunity_policies";

type Community = {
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



export default function CommunityHubPage() {
  const { user } = useSession();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<"public" | "my-groups" | "private-circles">("public");
  const [loadingCommunities, setLoadingCommunities] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [workingPostId, setWorkingPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentEditDrafts, setCommentEditDrafts] = useState<Record<string, string>>({});
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postDrafts, setPostDrafts] = useState<Record<string, { content: string; imageUrl: string }>>({});

  const [newPostContent, setNewPostContent] = useState("");
  const [newPostImageUrl, setNewPostImageUrl] = useState("");
  const [newPostCommunityId, setNewPostCommunityId] = useState("");

  // States cho cửa sổ chia sẻ (Sharing Window)
  const [sharingPostId, setSharingPostId] = useState<string | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const [isShareMinimized, setIsShareMinimized] = useState(false);

  const joinedCommunities = useMemo(
    () => communities.filter((community) => community.joinedByMe),
    [communities]
  );

  const loadCommunities = useCallback(async () => {
    try {
      setLoadingCommunities(true);
      const response = await fetch("/api/communities", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to load communities");
      setCommunities(data as Community[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load communities");
      setCommunities([]);
    } finally {
      setLoadingCommunities(false);
    }
  }, []);

  const loadFeed = useCallback(async () => {
    try {
      setLoadingPosts(true);
      const params = new URLSearchParams();
      params.set("scope", activeTab);
      if (activeTab !== "public") {
        params.set("joinedOnly", "true");
      }
      const response = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to load feed");
      setPosts(data as Post[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load feed");
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, [activeTab]);

  useEffect(() => {
    void loadCommunities();
  }, [loadCommunities]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const joinCommunity = async (communityId: string) => {
    if (!user) {
      toast.error("Please sign in first");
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
      if (!response.ok) throw new Error(data?.error || "Cannot join this group");
      toast.success("Joined community");
      await Promise.all([loadCommunities(), loadFeed()]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot join this group");
    }
  };

  const createPost = async () => {
    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    const content = newPostContent.trim();
    if (!content) {
      toast.error("Post content is required");
      return;
    }

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          imageUrl: newPostImageUrl.trim() || null,
          communityId: newPostCommunityId || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Cannot create post");

      setNewPostContent("");
      setNewPostImageUrl("");
      toast.success("Post created");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot create post");
    }
  };

  const toggleLike = async (postId: string) => {
    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Cannot like this post");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot like this post");
    } finally {
      setWorkingPostId(null);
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
      toast.error("Please sign in first");
      return;
    }

    const content = (postDrafts[postId]?.content || "").trim();
    const imageUrl = (postDrafts[postId]?.imageUrl || "").trim();
    if (!content) {
      toast.error("Post content is required");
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
      if (!response.ok) throw new Error(data?.error || "Cannot update this post");
      setEditingPostId(null);
      toast.success("Post updated");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot update this post");
    } finally {
      setWorkingPostId(null);
    }
  };

  const deletePost = async (postId: string) => {
    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    const confirmed = window.confirm("Delete this post? This action cannot be undone.");
    if (!confirmed) return;

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Cannot delete this post");
      setEditingPostId((current) => (current === postId ? null : current));
      toast.success("Post deleted");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot delete this post");
    } finally {
      setWorkingPostId(null);
    }
  };

  const handleShareClick = (postId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để chia sẻ");
      return;
    }
    setSharingPostId(postId);
    setShareMessage("");
    setIsShareMinimized(false);
  };

  const submitSharedPost = async () => {
    if (!sharingPostId || workingPostId) return;

    try {
      setWorkingPostId(sharingPostId);
      const response = await fetch(`/api/posts/${sharingPostId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: shareMessage.trim() || "Đã chia sẻ từ Cộng đồng" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể chia sẻ bài viết này");
      
      toast.success("Đã chia sẻ lên hồ sơ của bạn");
      setSharingPostId(null);
      await loadFeed();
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
      await loadFeed();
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
      toast.error("Vui lòng đăng nhập để chỉnh sửa bình luận");
      return;
    }

    const content = (commentEditDrafts[commentId] || "").trim();
    if (!content) {
      toast.error("Nội dung bình luận là bắt buộc");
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
      if (!response.ok) throw new Error(data?.error || "Không thể sửa bình luận này");

      setEditingCommentId(null);
      toast.success("Bình luận đã được cập nhật");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể sửa bình luận này");
    } finally {
      setWorkingPostId(null);
    }
  };

  const deleteComment = async (postId: string, commentId: string) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để xóa bình luận");
      return;
    }

    const confirmed = window.confirm("Xóa bình luận này?");
    if (!confirmed) return;

    try {
      setWorkingPostId(postId);
      const response = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Không thể xóa bình luận này");

      setEditingCommentId((current) => (current === commentId ? null : current));
      toast.success("Bình luận đã được xóa");
      await loadFeed();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa bình luận này");
    } finally {
      setWorkingPostId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 xl:grid-cols-12">
        <div className="space-y-8 xl:col-span-8">
          <header className="space-y-2">
            <h1 className="font-headline text-4xl tracking-tight text-primary">Cổng thông tin cộng đồng</h1>
            <p className="text-on-surface-variant">Chia sẻ niềm tin của bạn. Bạn có thể đăng lên trực tiếp trong mục Công khai.</p>
          </header>

          {user ? (
            <MarkdownComposer
              value={newPostContent}
              onChange={setNewPostContent}
              onSubmit={createPost}
              imageUrl={newPostImageUrl}
              onImageUrlChange={setNewPostImageUrl}
              submitLabel="Post"
              placeholder="Chia sẻ niểm tin hoặc dâng lời cầu thay..."
              communities={joinedCommunities.map((community) => ({ id: community.id, name: community.name }))}
              selectedCommunityId={newPostCommunityId}
              onSelectCommunity={setNewPostCommunityId}
              allowPublicPost
            />
          ) : null}

          <div className="flex gap-8 border-b border-surface-variant pb-2 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("public")}
              className={activeTab === "public" ? "border-b-2 border-secondary pb-2 text-primary" : "pb-2 text-on-surface-variant"}
            >
              Bản tin công khai
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("my-groups")}
              className={activeTab === "my-groups" ? "border-b-2 border-secondary pb-2 text-primary" : "pb-2 text-on-surface-variant"}
            >
              Nhóm của tôi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("private-circles")}
              className={activeTab === "private-circles" ? "border-b-2 border-secondary pb-2 text-primary" : "pb-2 text-on-surface-variant"}
            >
              Vòng riêng tư
            </button>
          </div>

          {loadingPosts ? (
            <div className="rounded-xl bg-surface-container-low p-6 text-sm text-on-surface-variant">Đang tải bảng tin...</div>
          ) : posts.length === 0 && joinedCommunities.length === 0 ? (
            <div className="space-y-4">
              {DEFAULT_INTRO_POSTS.map((post) => (
                <article key={post.id} className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6">
                  <div className="mb-2 inline-flex rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Welcome</div>
                  <h3 className="font-headline text-xl text-primary">{post.title}</h3>
                  <p className="mt-2 text-on-surface-variant">{post.content}</p>
                </article>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low p-6 text-sm text-on-surface-variant">Không có bài viết nào trong mục này.</div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="rounded-xl bg-surface-container-lowest p-6 shadow-[0px_12px_32px_rgba(27,29,14,0.05)]">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.user.image || ""} />
                      <AvatarFallback>{post.user.name?.[0] || "U"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="text-sm font-bold text-primary">{post.user.name}</h4>
                      <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                        {new Date(post.createdAt).toLocaleString()} {post.communityName ? `► ${post.communityName}` : " ► Public"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {user?.id === post.user.id ? (
                      <>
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
                            Xoá
                          </span>
                        </button>
                      </>
                    ) : null}
                    {post.communityId ? (
                      <Link href={`/community/${post.communityId}`} className="text-xs font-bold text-secondary hover:underline">
                        Truy cập nhóm
                      </Link>
                    ) : null}
                  </div>
                </div>

                {editingPostId === post.id ? (
                  <div className="mb-4 space-y-3">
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
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                        onClick={() => savePost(post.id)}
                        disabled={workingPostId === post.id}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className="mb-4 space-y-2 text-on-surface"
                      dangerouslySetInnerHTML={{ __html: markdownToHtml(post.content) }}
                    />
                    {post.imageUrl ? (
                      <Image
                        src={post.imageUrl}
                        alt="Post attachment"
                        width={1200}
                        height={675}
                        className="mb-4 max-h-[420px] w-full rounded-xl border border-outline-variant/20 object-cover"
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
                  <button type="button" onClick={() => handleShareClick(post.id)} disabled={workingPostId === post.id} className="ml-auto hover:text-secondary">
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
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-xs font-bold text-red-600 hover:underline"
                              onClick={() => deleteComment(post.id, comment.id)}
                              disabled={workingPostId === post.id}
                            >
                              Delete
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
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="rounded bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
                              onClick={() => saveComment(post.id, comment.id)}
                              disabled={workingPostId === post.id}
                            >
                              Save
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
                      Send
                    </button>
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>

        <aside className="space-y-8 xl:col-span-4">
          <div className="overflow-hidden rounded-xl bg-primary text-on-primary">
            <div className="p-6">
              <h3 className="font-headline text-xl">Tạo nhóm mới</h3>
              <p className="mt-2 text-sm text-primary-fixed">Công khai hoặc riêng tư, với biểu tượng và ảnh bìa tùy chỉnh.</p>
              <Link href="/community/create" className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary-fixed-dim px-5 py-2 text-sm font-bold text-on-secondary-fixed">
                <Plus size={14} />
                Tạo Nhóm
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low p-6">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-secondary">Nhóm được đề xuất</h4>
            {loadingCommunities ? (
              <p className="text-sm text-on-surface-variant">Đang tải nhóm...</p>
            ) : (
              <div className="space-y-3">
                {communities.map((community) => (
                  <div key={community.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-variant text-primary">
                      <span className="material-symbols-outlined text-base">{community.icon || "groups"}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-primary">{community.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{community.memberCount} thành viên • {community.isPublic ? "Public" : "Private"}</p>
                    </div>
                    {community.joinedByMe ? (
                      <Link href={`/community/${community.id}`} className="text-xs font-bold text-secondary hover:underline">Mở</Link>
                    ) : (
                      <button type="button" onClick={() => joinCommunity(community.id)} className="text-xs font-bold text-secondary hover:underline">
                        Tham gia
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-outline-variant/20 p-6">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={18} className="text-secondary" />
              <h4 className="text-sm font-bold text-primary">Quy tắc ứng xử</h4>
            </div>
            <ul className="space-y-2 text-xs text-on-surface-variant">
              {COMMUNITY_POLICIES.map((policy) => (
                <li key={policy}>- {policy}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Floating Share Window */}
      {sharingPostId && (
        <MarkdownComposer
          isFloating
          headerTitle="Chia sẻ bài viết"
          value={shareMessage}
          onChange={setShareMessage}
          onSubmit={submitSharedPost}
          onClose={() => setSharingPostId(null)}
          isMinimized={isShareMinimized}
          onMinimizeToggle={() => setIsShareMinimized(!isShareMinimized)}
          submitLabel="Chia sẻ ngay"
          placeholder="Viết thêm suy nghĩ của bạn về bài viết này..."
          disabled={!!workingPostId}
        />
      )}
    </div>
  );
}
