"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { register } from "@/actions/auth-client";
import { signInWithEmail, signInWithGoogle } from "@/actions/auth";
import Link from "next/link";
import { AppleIcon, BadgeCheck, CloudSync, RefreshCcwDot } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Tên ít nhất 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu ít nhất 6 ký tự"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu không khớp",
  path: ["confirmPassword"],
});

type RegisterData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const result = await register({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Đăng ký thành công! Chào mừng bạn.");
        // Với Supabase Client SDK và confirm email đã tắt,
        // người dùng đã được đăng nhập ngay lập tức.
        await router.push("/app");
        router.refresh();
      }
    } catch (error) {
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center relative overflow-hidden px-4 py-12 min-h-screen">
      {/* Abstract Background Texture */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(233,193,118,0.1)_0%,_transparent_50%)]" />
        <div
          className="w-full h-full object-cover opacity-20 mix-blend-multiply"
          style={{
            backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDfAbYre934-deqHdmS-_psEeWZvzbncgXneeSFPwUv3-6MaKpeDzagTCu3Or5PbwCTd9WfbSOBawxvyDxsvw7gm9J_-dK3un-arKDVxPr0qMTQOGd_kMPl8kAETas6EfGJTIaPyQn5SNS-9uvhk02G6c61BUJp3y0Xiy8xXcqiL_knN42rW9kzuVWgY3efTCEczd705uR0GtvmftGgEaYzFSrLGcrsHkVD1I9lLrE7IubdBoi9ce0CHbo1brJJEPwcuLLbZfz0JULF")',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
      </div>

      {/* Auth Container */}
      <div className="relative z-10 w-full max-w-5xl flex flex-col md:flex-row bg-[#fbfbe2] shadow-[0px_12px_32px_rgba(27,29,14,0.05)] rounded-xl overflow-hidden">
        {/* Branding Side */}
        <div className="hidden md:flex md:w-5/12 bg-[#00003c] p-12 flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex item-start justify-start space-x-2">
              <h1 className="font-serif text-3xl font-bold text-[#fbfbe2] mb-2 tracking-wide">Trung Tín  </h1>
              <BadgeCheck size={20} className="text-blue-400 mb-4" />
            </div>
            <p className="text-[#e4e4cc]/80 text-sm uppercase tracking-[0.2em]">
              Kết nối cộng đồng Cơ Đốc
            </p>
          </div>
          <div className="relative z-10 mb-12">

            <blockquote className="font-serif text-2xl leading-relaxed text-[#fbfbe2] italic">
              &ldquo;
               Hãy để ánh sáng của bạn tỏa sáng trước mặt người khác, để họ có thể thấy việc tốt bạn làm và tôn vinh Cha của bạn ở trên trời.
              &rdquo;
            </blockquote>
            <p className="mt-4 text-[#e4e4cc]/60 text-sm"></p>
          </div>
          {/* Decorative Element */}
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#775a19]/10 rounded-full blur-3xl" />
        </div>

        {/* Form Side */}
        <div className="flex-grow p-8 md:p-16 lg:p-20 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-10 text-center md:text-left">
              <h2 className="font-serif text-3xl font-bold text-[#00003c] mb-3">Tạo tài khoản mới</h2>
              <p className="text-[#464653]">Tham gia và kết nối với cộng đồng Cơ Đốc</p>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#00003c] uppercase tracking-widest ml-1" htmlFor="name">
                  Họ và tên
                </label>
                <input
                  {...registerField("name")}
                  id="name"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3 py-3 bg-transparent border-b border-[#c6c5d5] focus:border-[#775a19] focus:ring-0 transition-colors text-[#1b1d0e] placeholder:text-[#767684]"
                />
                {errors.name && (
                  <p className="text-xs text-red-500 ml-1">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#00003c] uppercase tracking-widest ml-1" htmlFor="email">
                  Email
                </label>
                <input
                  {...registerField("email")}
                  id="email"
                  type="email"
                  placeholder="Ten@vidu.com"
                  className="w-full px-3 py-3 bg-transparent border-b border-[#c6c5d5] focus:border-[#775a19] focus:ring-0 transition-colors text-[#1b1d0e] placeholder:text-[#767684]"
                />
                {errors.email && (
                  <p className="text-xs text-red-500 ml-1">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#00003c] uppercase tracking-widest ml-1" htmlFor="password">
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    {...registerField("password")}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full px-3 py-3 bg-transparent border-b border-[#c6c5d5] focus:border-[#775a19] focus:ring-0 transition-colors text-[#1b1d0e] placeholder:text-[#767684] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#767684] hover:text-[#00003c]"
                  >
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 ml-1">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#00003c] uppercase tracking-widest ml-1" htmlFor="confirmPassword">
                  Xác nhận mật khẩu
                </label>
                <input
                  {...registerField("confirmPassword")}
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full px-3 py-3 bg-transparent border-b border-[#c6c5d5] focus:border-[#775a19] focus:ring-0 transition-colors text-[#1b1d0e] placeholder:text-[#767684]"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500 ml-1">{errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00003c] text-[#fbfbe2] py-4 rounded-xl font-bold text-sm tracking-widest uppercase hover:bg-[#00003c]/90 transition-all shadow-lg shadow-[#00003c]/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCcwDot size={20} className="animate-spin" />
                      Đang đăng ký...
                    </>
                  ) : (
                    "Đăng Ký"
                  )}
                </button>
              </div>
            </form>

            {/* Divider */}
            <div className="relative my-10">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#e4e4cc]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-primary rounded-full text-[#e4e4cc]">Hoặc kết nối qua</span>
              </div>
            </div>

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleGoogleSignIn}
                className="flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[#c6c5d5] hover:bg-[#f5f5dc] transition-colors group"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-sm font-semibold text-[#00003c]">Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[#c6c5d5] hover:bg-[#f5f5dc] transition-colors group">
                <AppleIcon size={20} className="text-[#00003c]/40 group-hover:text-[#00003c] transition-colors" />
                <span className="text-sm font-semibold text-[#00003c]">Apple</span>
              </button>
            </div>

            {/* Toggle Auth Mode */}
            <div className="mt-12 text-center">
              <p className="text-[#464653] text-sm">
                Bạn đã có tài khoản?{" "}
                <Link href="/login" className="text-[#775a19] font-bold hover:underline ml-1">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Credits */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center opacity-40">
        <p className="text-xs tracking-[0.3em] uppercase text-[#464653]">© 2024 Trung Tín • Hòa bình nội tại</p>
      </div>
    </main>
  );
}