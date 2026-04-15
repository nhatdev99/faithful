"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { MarkdownRichEditor } from "@/components/editor/MarkdownRichEditor";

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
}: MarkdownComposerProps) {
  const [showImageInput, setShowImageInput] = useState(Boolean(imageUrl));
  const [imagePreviewError, setImagePreviewError] = useState(false);

  const canPreviewImage = showImageInput && !!imageUrl.trim() && !imagePreviewError;

  return (
    <div className="rounded-xl border border-outline-variant/15 bg-surface-container-lowest p-5 shadow-[0px_12px_32px_rgba(27,29,14,0.05)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Chia sẻ bài viết</h2>
        <div className="flex items-center gap-2">
          {onImageUrlChange ? (
            <button
              type="button"
              onClick={() => {
                if (showImageInput) {
                  onImageUrlChange("");
                }
                setShowImageInput((prev) => !prev);
                setImagePreviewError(false);
              }}
              className="inline-flex items-center gap-1 rounded bg-surface-container px-2 py-1 text-xs font-semibold"
            >
              {showImageInput ? <X size={14} /> : <ImagePlus size={14} />}
              {showImageInput ? "Ẩn ảnh" : "Thêm ảnh"}
            </button>
          ) : null}
        </div>
      </div>

      <MarkdownRichEditor
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
      />

      {onImageUrlChange && showImageInput ? (
        <div className="mt-3">
          <label className="mb-1 block text-xs font-semibold text-on-surface-variant">Liên kết hình ảnh (tùy chọn)</label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => {
              onImageUrlChange(e.target.value);
              setImagePreviewError(false);
            }}
            placeholder="https://example.com/image.jpg"
            disabled={disabled}
            className="w-full rounded-lg border border-outline-variant/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-secondary"
          />

          {canPreviewImage ? (
            <div className="mt-3 rounded-lg border border-outline-variant/20 bg-surface-container-low p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Image preview"
                className="max-h-[240px] w-full rounded-md object-cover"
                onError={() => setImagePreviewError(true)}
              />
            </div>
          ) : null}

          {showImageInput && imageUrl.trim() && imagePreviewError ? (
            <p className="mt-2 text-xs text-destructive">Không xem trước được ảnh từ link này.</p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 flex justify-end space-x-3">
        {onSelectCommunity ? (
          <select
            className="rounded-lg border border-outline-variant/40 bg-surface px-3 py-2 text-xs"
            value={selectedCommunityId}
            onChange={(e) => onSelectCommunity(e.target.value)}
          >
            {allowPublicPost ? <option value="">Cong khai (Ngoai nhom)</option> : null}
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
          disabled={disabled}
          className="rounded-full bg-primary px-6 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
