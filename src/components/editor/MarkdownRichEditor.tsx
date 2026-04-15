"use client";

import { useEffect, useRef } from "react";
import { Bold, Code, Heading2, Italic, Link2, List, Quote } from "lucide-react";
import { editorHtmlToMarkdown, markdownToEditorHtml } from "@/lib/markdown";

type MarkdownRichEditorProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  minHeightClassName?: string;
};

export function MarkdownRichEditor({
  value,
  onChange,
  disabled = false,
  placeholder = "Nhập nội dung...",
  minHeightClassName = "min-h-[160px]",
}: MarkdownRichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || syncingRef.current) return;

    const currentMarkdown = editorHtmlToMarkdown(editor.innerHTML);
    if (currentMarkdown !== value) {
      editor.innerHTML = markdownToEditorHtml(value || "");
    }
  }, [value]);

  const emitChange = () => {
    const editor = editorRef.current;
    if (!editor) return;
    syncingRef.current = true;
    onChange(editorHtmlToMarkdown(editor.innerHTML));
    syncingRef.current = false;
  };

  const run = (command: string, commandValue?: string) => {
    const editor = editorRef.current;
    if (!editor || disabled) return;
    editor.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const insertLink = () => {
    const url = window.prompt("Nhập liên kết (https://...)");
    if (!url) return;
    run("createLink", url);
  };

  return (
    <div className="rounded-lg border border-outline-variant/30">
      <div className="flex flex-wrap gap-1 border-b border-outline-variant/20 bg-surface-container-lowest p-2">
        <button type="button" onClick={() => run("bold")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Đậm">
          <Bold size={14} />
        </button>
        <button type="button" onClick={() => run("italic")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Nghiêng">
          <Italic size={14} />
        </button>
        <button type="button" onClick={() => run("formatBlock", "H2")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Tiêu đề">
          <Heading2 size={14} />
        </button>
        <button type="button" onClick={() => run("insertUnorderedList")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Danh sách">
          <List size={14} />
        </button>
        <button type="button" onClick={() => run("formatBlock", "BLOCKQUOTE")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Trích dẫn">
          <Quote size={14} />
        </button>
        <button type="button" onClick={() => run("formatBlock", "PRE")} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Code">
          <Code size={14} />
        </button>
        <button type="button" onClick={insertLink} className="rounded p-2 hover:bg-surface-container" disabled={disabled} title="Liên kết">
          <Link2 size={14} />
        </button>
      </div>

      <div
        ref={editorRef}
        className={`${minHeightClassName} w-full rounded-b-lg bg-transparent p-3 text-sm outline-none`}
        contentEditable={!disabled}
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={emitChange}
      />
    </div>
  );
}
