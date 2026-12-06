"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { signInWithEmail, signInWithGoogle } from "@/actions/auth";
import { register } from "@/actions/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu ít nhất 6 ký tự"),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Tên ít nhất 2 ký tự"),
});

type FormData = z.infer<typeof loginSchema> & { name?: string };

interface AuthFormProps {
  type: "login" | "register";
}

export function AuthForm({ type }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(type === "login" ? loginSchema : registerSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      if (type === "login") {
        const result = await signInWithEmail({
          email: data.email,
          password: data.password,
        });

        if (result?.error) {
          toast.error(result.error);
        } else {
          toast.success("Đăng nhập thành công!");
          router.push("/app");
          router.refresh();
        }
      } else {
        const result = await register(data as any);
        if (result.error) {
          toast.error(result.error);
        } else {
          toast.success("Đăng ký thành công! Chào mừng bạn.");
          // Với Supabase Client SDK và confirm email đã tắt,
          // người dùng đã được đăng nhập ngay lập tức.
          router.push("/app");
          router.refresh();
        }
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md p-8 space-y-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden relative"
    >
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">
          {type === "login" ? "Chào mừng trở lại" : "Tạo tài khoản mới"}
        </h1>
        <p className="text-white/60 text-sm">
          {type === "login" 
            ? "Mừng anh chị em quay lại với Trung Tín" 
            : "Bắt đầu hành trình tâm linh số cùng cộng đồng"}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <AnimatePresence mode="wait">
          {type === "register" && (
            <motion.div
              key="name"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="relative"
            >
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
              <input
                {...registerField("name")}
                placeholder="Họ và tên"
                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder:text-white/30 transition-all font-body"
              />
              {errors.name && (
                <p className="text-red-400 text-xs mt-1 ml-1">{errors.name.message}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
          <input
            {...registerField("email")}
            type="email"
            placeholder="Địa chỉ Email"
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder:text-white/30 transition-all font-body"
          />
          {errors.email && (
            <p className="text-red-400 text-xs mt-1 ml-1">{errors.email.message}</p>
          )}
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
          <input
            {...registerField("password")}
            type={showPassword ? "text" : "password"}
            placeholder="Mật khẩu"
            className="w-full pl-11 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder:text-white/30 transition-all font-body"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
          {errors.password && (
            <p className="text-red-400 text-xs mt-1 ml-1">{errors.password.message}</p>
          )}
        </div>

        {type === "login" && (
          <div className="flex justify-end">
            <button type="button" className="text-xs text-primary hover:underline transition-all">
              Quên mật khẩu?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              {type === "login" ? "Đăng nhập" : "Đăng ký"}
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="relative flex items-center gap-4 py-2">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-xs text-white/30 uppercase tracking-widest">Hoặc tiếp tục với</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <button
        onClick={handleGoogleSignIn}
        className="w-full py-3 px-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 text-white font-medium group"
      >
        <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Google
      </button>

      <div className="text-center">
        <button
          onClick={() => {
            router.push(type === "login" ? "/register" : "/login");
          }}
          className="text-sm text-white/40 hover:text-white transition-colors"
        >
          {type === "login" 
            ? "Chưa có tài khoản? Nhấn để Đăng ký" 
            : "Đã có tài khoản? Quay lại Đăng nhập"}
        </button>
      </div>

      <div className="absolute top-0 right-0 -z-10 w-32 h-32 bg-primary/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 -z-10 w-32 h-32 bg-secondary/10 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2" />
    </motion.div>
  );
}
