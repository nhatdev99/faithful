import { useState } from "react";
import { ImagePlus, X, Minus, Maximize2, Send } from "lucide-react";
import { MarkdownRichEditor } from "@/components/editor/MarkdownRichEditor";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type CommunityOption = {
  id: string;
  name: string;
};

interface MarkdownComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  imageUrl?: string;
  onImageUrlChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  submitLabel?: string;
  communities?: CommunityOption[];
  selectedCommunityId?: string;
  onSelectCommunity?: (communityId: string) => void;
  allowPublicPost?: boolean;
  // Chi tiết mới cho tính năng thu nhỏ
  isMinimized?: boolean;
  onMinimizeToggle?: () => void;
  onClose?: () => void;
  isFloating?: boolean;
  headerTitle?: string;
  className?: string;
}

export function MarkdownComposer({
  value,
  onChange,
  onSubmit,
  imageUrl = "",
  onImageUrlChange,
  disabled = false,
  placeholder = "Viết nội dung của bạn...",
  submitLabel = "Post",
  communities = [],
  selectedCommunityId = "",
  onSelectCommunity,
  allowPublicPost = true,
  isMinimized = false,
  onMinimizeToggle,
  onClose,
  isFloating = false,
  headerTitle = "Chia sẻ bài viết",
  className,
}: MarkdownComposerProps) {
  const [showImageInput, setShowImageInput] = useState(Boolean(imageUrl));
  const [imagePreviewError, setImagePreviewError] = useState(false);

  const canPreviewImage = showImageInput && !!imageUrl.trim() && !imagePreviewError;

  return (
    <motion.div
      layout
      initial={false}
      animate={{ 
        width: isFloating ? (isMinimized ? 280 : 400) : "100%",
        height: "auto"
      }}
      className={cn(
        "overflow-hidden rounded-xl border border-outline-variant/15 bg-surface-container-lowest shadow-[0px_12px_32px_rgba(27,29,14,0.1)]",
        isFloating && "fixed bottom-4 right-4 z-50",
        className
      )}
    >
      {/* Header Bar */}
      <div 
        className={cn(
          "flex items-center justify-between gap-3 bg-surface-container-low/50 px-5 py-3 transition-colors",
          isMinimized && "cursor-pointer hover:bg-surface-container-high/80"
        )}
        onClick={() => isMinimized && onMinimizeToggle?.()}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          {isMinimized && <Send size={14} className="text-primary" />}
          <h2 className={cn(
            "truncate font-bold text-on-surface",
            isMinimized ? "text-sm" : "text-xl"
          )}>
            {headerTitle}
          </h2>
          {isMinimized && value.trim() && (
            <span className="text-[10px] text-on-surface-variant italic">• Đang soạn...</span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {onMinimizeToggle && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMinimizeToggle();
              }}
              className="rounded-full p-1.5 hover:bg-surface-container-highest/50 transition-colors"
              title={isMinimized ? "Mở rộng" : "Thu nhỏ"}
            >
              {isMinimized ? <Maximize2 size={16} /> : <Minus size={16} />}
            </button>
          )}
          
          {onClose && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="rounded-full p-1.5 hover:bg-error/10 hover:text-error transition-colors"
              title="Đóng"
            >
              <X size={16} />
            </button>
          )}

          {!isFloating && !isMinimized && onImageUrlChange && (
            <button
              type="button"
              onClick={() => {
                if (showImageInput) {
                  onImageUrlChange("");
                }
                setShowImageInput((prev) => !prev);
                setImagePreviewError(false);
              }}
              className="ml-2 inline-flex items-center gap-1 rounded bg-surface-container px-2 py-1 text-xs font-semibold"
            >
              {showImageInput ? <X size={14} /> : <ImagePlus size={14} />}
              {showImageInput ? "Ẩn ảnh" : "Thêm ảnh"}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!isMinimized && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="p-5"
          >
            <MarkdownRichEditor
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              disabled={disabled}
            />

            {onImageUrlChange && showImageInput ? (
              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold text-on-surface-variant italic">
                  Liên kết hình ảnh (tùy chọn)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      onImageUrlChange(e.target.value);
                      setImagePreviewError(false);
                    }}
                    placeholder="https://example.com/image.jpg"
                    disabled={disabled}
                    className="w-full rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-secondary transition-all"
                  />
                  {isFloating && (
                    <button
                      type="button"
                      onClick={() => setShowImageInput(false)}
                      className="rounded-lg bg-surface-container p-2 hover:bg-surface-container-high"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                {canPreviewImage ? (
                  <div className="mt-3 rounded-lg border border-outline-variant/20 bg-surface-container-low p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Image preview"
                      className="max-h-[180px] w-full rounded-md object-cover"
                      onError={() => setImagePreviewError(true)}
                    />
                  </div>
                ) : null}

                {showImageInput && imageUrl.trim() && imagePreviewError ? (
                  <p className="mt-2 text-xs text-destructive">Không xem trước được ảnh từ link này.</p>
                ) : null}
              </div>
            ) : isFloating && !showImageInput && onImageUrlChange ? (
              <button
                type="button"
                onClick={() => setShowImageInput(true)}
                className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-secondary hover:underline"
              >
                <ImagePlus size={14} /> Thêm hình ảnh minh họa
              </button>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
              {onSelectCommunity ? (
                <select
                  className="rounded-lg border border-outline-variant/40 bg-surface px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-primary/20"
                  value={selectedCommunityId}
                  onChange={(e) => onSelectCommunity(e.target.value)}
                >
                  {allowPublicPost ? <option value="">Công khai (Ngoài nhóm)</option> : null}
                  {communities.map((community) => (
                    <option key={community.id} value={community.id}>
                      {community.name}
                    </option>
                  ))}
                </select>
              ) : null}
              <button
                type="button"
                onClick={onSubmit}
                disabled={disabled || !value.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 hover:shadow-lg disabled:opacity-60 transition-all active:scale-95"
              >
                <Send size={16} />
                {submitLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

