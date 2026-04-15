"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateUserProfile } from "@/lib/actions/user-actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface EditProfileDialogProps {
  user: {
    id: string;
    name?: string | null;
    bio?: string | null;
    location?: string | null;
    image?: string | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const EditProfileDialog: React.FC<EditProfileDialogProps> = ({
  user,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name || "",
    bio: user.bio || "",
    location: user.location || "",
    image: user.image || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateUserProfile(user.id, formData);
      if (result.success) {
        toast.success("Đã cập nhật hồ sơ thành công!");
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(result.error || "Có lỗi xảy ra");
      }
    } catch (error) {
      toast.error("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-surface-container-lowest border-outline-variant/20 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline text-primary">
            Sửa Hồ Sơ Cá Nhân
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Họ và tên
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-surface-container-low border-outline-variant/30 focus:ring-primary"
              placeholder="Nhập tên của bro..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image" className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">
              URL Ảnh đại diện
            </Label>
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="bg-surface-container-low border-outline-variant/30 focus:ring-primary"
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Vị trí
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="bg-surface-container-low border-outline-variant/30 focus:ring-primary"
              placeholder="Ví dụ: TP. Hồ Chí Minh"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Tiểu sử / Câu châm ngôn
            </Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="bg-surface-container-low border-outline-variant/30 focus:ring-primary min-h-[100px] resize-none"
              placeholder="Chia sẻ một chút về hành trình đức tin của bro..."
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-on-surface-variant hover:bg-surface-container"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary hover:bg-primary/90 text-white min-w-[120px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
