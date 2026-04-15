"use client";

import { MessageSquare, Heart, Share2, Image as ImageIcon, Users, CalendarDays, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";

interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  likes: number;
  createdAt: string;
  user: {
    name: string;
    image?: string;
  };
}

export default function CommunityPage() {
  const { user } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState("");

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const response = await fetch("/api/posts");
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Error loading posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async () => {
    if (!newPostContent.trim()) return;

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newPostContent }),
      });

      if (response.ok) {
        const newPost = await response.json();
        setPosts([newPost, ...posts]);
        setNewPostContent("");
      }
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-12 bg-surface">
      <header className="px-4 md:px-8 py-8 lg:py-12 max-w-7xl mx-auto border-b border-outline-variant/30">
        <h2 className="text-3xl lg:text-4xl font-headline font-bold text-primary tracking-tight mb-2">Cộng Đồng</h2>
        <p className="text-on-surface-variant font-medium">Bày tỏ niềm tin, chia sẻ hy vọng và yêu thương lẫn nhau.</p>
      </header>

      <section className="px-4 md:px-8 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 py-8">
        {/* Main Feed */}
        <div className="col-span-1 md:col-span-8 space-y-6">
          {/* Post Creation */}
          {user && (
            <div className="bg-surface-container p-6 rounded-2xl shadow-sm border border-outline-variant/20">
              <div className="flex gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.user_metadata?.picture || ""} />
                  <AvatarFallback>{user?.email?.[0] || "U"}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <textarea
                    className="w-full bg-transparent resize-none border-none focus:ring-0 text-on-surface placeholder:text-on-surface-variant/70 text-lg outline-none"
                    rows={2}
                    placeholder="Bạn đang suy ngẫm về điều gì trong lời Chúa hôm nay?"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                  ></textarea>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-outline-variant/30">
                    <div className="flex gap-2">
                      <button className="p-2 text-on-surface-variant hover:bg-surface-variant rounded-full transition-colors">
                        <ImageIcon size={20} />
                      </button>
                    </div>
                    <button
                      onClick={createPost}
                      className="px-6 py-2 bg-primary text-primary-foreground font-bold rounded-full hover:bg-primary/90 transition-colors"
                    >
                      Chia sẻ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3 items-center">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.user.image || ""} />
                      <AvatarFallback>{post.user.name?.[0] || "U"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-bold text-primary">{post.user.name}</h4>
                      <p className="text-xs text-on-surface-variant">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-on-surface mb-4">{post.content}</p>
                {post.imageUrl && (
                  <img src={post.imageUrl} alt="Post image" className="rounded-lg mb-4" />
                )}
                <div className="flex gap-4 pt-4 border-t border-outline-variant/30">
                  <button className="flex items-center gap-2 text-on-surface-variant hover:text-secondary transition-colors">
                    <Heart size={18} />
                    <span>{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                    <MessageSquare size={18} />
                    <span>Reply</span>
                  </button>
                  <button className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                    <Share2 size={18} />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))
          )}

          {posts.length === 0 && !loading && (
            <div className="text-center py-8 text-on-surface-variant">
              Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ!
            </div>
          )}
        </div>

        {/* Sidebar Space */}
        <div className="col-span-1 md:col-span-4 space-y-8">
          {/* Group Suggestions */}
          <div className="bg-surface-container-low p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-6">
              <Users className="text-secondary" size={20} />
              <h3 className="font-headline font-bold text-lg text-primary">Khám Phá Nhóm</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex gap-3 items-center group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-surface-variant flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-bold text-primary group-hover:text-secondary transition-colors text-sm">Cầu Nguyện Sáng Sớm</h4>
                  <p className="text-xs text-on-surface-variant">45 thành viên</p>
                </div>
                <button className="px-3 py-1 bg-surface-container border border-outline-variant rounded-full text-xs font-bold hover:bg-secondary hover:text-white transition-colors">Tham gia</button>
              </div>
              
              <div className="flex gap-3 items-center group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-surface-variant flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-bold text-primary group-hover:text-secondary transition-colors text-sm">Thanh Niên Báp-tít</h4>
                  <p className="text-xs text-on-surface-variant">120 thành viên</p>
                </div>
                <button className="px-3 py-1 bg-surface-container border border-outline-variant rounded-full text-xs font-bold hover:bg-secondary hover:text-white transition-colors">Tham gia</button>
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-surface-container-low p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-6">
              <CalendarDays className="text-secondary" size={20} />
              <h3 className="font-headline font-bold text-lg text-primary">Sự Kiện Sắp Tới</h3>
            </div>
            
            <div className="space-y-4">
              <div className="border-l-2 border-secondary pl-3">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Tối nay, 20:00</p>
                <h4 className="font-bold text-primary text-sm">Học Kinh Thánh Nhóm Nhỏ</h4>
                <p className="text-xs text-on-surface-variant mt-1">Google Meet</p>
              </div>
              <div className="border-l-2 border-outline-variant pl-3">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">CN tới, 09:00</p>
                <h4 className="font-bold text-primary text-sm">Lễ Cảm Tạ</h4>
                <p className="text-xs text-on-surface-variant mt-1">Nhà Thờ Chính</p>
              </div>
            </div>
          </div>
          
        </div>
      </section>
    </div>
  );
}
