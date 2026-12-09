"use client";

import { useSession } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import { Sermon } from "@/types/sermon";
import { getSermons } from "@/services/sermon-service";
import { Library, ShieldCheck, ExternalLink, Info } from "lucide-react";

export default function SermonsPage() {
  const { user } = useSession();
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadSermons();
    }
  }, [user]);

  const loadSermons = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await getSermons(user.id);
      setSermons(Array.isArray(data) ? data : []);
    } catch {
      setSermons([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Please sign in to view sermons.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Bài Giảng</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {sermons.map((sermon) => (
            <div key={sermon.id} className="border p-4 rounded">
              <h2 className="font-semibold">{sermon.title || "Bài giảng chưa có tiêu đề"}</h2>
              <p className="text-sm text-gray-600">{sermon.description ?? ""}</p>
              <p className="mt-2">{(sermon.content ?? "").substring(0, 200)}...</p>
            </div>
          ))}
          {sermons.length === 0 && (
            <div className="mt-8 max-w-2xl mx-auto">
              <div className="bg-[#fbfbe2]/60 backdrop-blur-sm border border-[#a8812f]/20 rounded-2xl p-8 shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-[#a8812f]/10 rounded-full flex items-center justify-center text-[#a8812f]">
                    <Library size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold font-serif text-primary">Thông báo về Nguồn Học Liệu</h2>
                    <p className="text-sm text-on-surface/60 italic">Đang trong quá trình xin phép kết nối dữ liệu</p>
                  </div>
                </div>

                <div className="space-y-6 text-on-surface/80 leading-relaxed">
                  <p>
                    Chào bạn, chúng tôi hiện đang trong quá trình trao đổi để xin phép tích hợp các nguồn bài giảng phong phú từ
                    <strong className="text-secondary"> Thư Viện Tin Lành</strong> vào ứng dụng Faithful.
                  </p>

                  <div className="grid gap-4 py-4">
                    <div className="flex gap-4 items-start">
                      <div className="mt-1 text-secondary"><ShieldCheck size={18} /></div>
                      <div>
                        <p className="font-bold text-sm text-primary uppercase tracking-wider">Tôn trọng Bản quyền</p>
                        <p className="text-sm">Chúng tôi chỉ sử dụng metadata (Tiêu đề, Tác giả, Ngày đăng) và không sao chép nội dung gốc.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="mt-1 text-secondary"><ExternalLink size={18} /></div>
                      <div>
                        <p className="font-bold text-sm text-primary uppercase tracking-wider">Kết nối Trực tiếp</p>
                        <p className="text-sm">Mọi nội dung chi tiết sẽ được dẫn trực tiếp đến trang gốc của Thư Viện Tin Lành để đảm bảo quyền lợi của tác giả.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="mt-1 text-secondary"><Info size={18} /></div>
                      <div>
                        <p className="font-bold text-sm text-primary uppercase tracking-wider">Mục tiêu Cộng đồng</p>
                        <p className="text-sm">Giúp người dùng dễ dàng tiếp cận các bài giảng chất lượng, đồng thời góp phần điều hướng lượt truy cập về trang nguồn.</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm italic border-t border-[#a8812f]/10 pt-4">
                    “Chúng tôi cam kết luôn ghi rõ nguồn và giữ nguyên các liên kết gốc để tôn trọng công khó của những người phục vụ.”
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}