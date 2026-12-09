"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface InviteCopyBoxProps {
  code: string;
}

export function InviteCopyBox({ code }: InviteCopyBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#c6c5d5]/80 bg-[#f6f6ea] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7d5912]">
          Mã mời đồng hành
        </p>
        <p
          data-testid="invite-code-value"
          className="mt-1 font-mono text-2xl font-bold tracking-[0.14em] text-[#00003c] sm:text-3xl"
        >
          {code}
        </p>
      </div>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#7d5912]/30 bg-white px-4 py-2.5 text-sm font-bold text-[#00003c] shadow-xs transition-colors hover:bg-[#f5f5dc] active:scale-[0.98]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-700" />
            <span className="text-emerald-800">Đã sao chép</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 text-[#7d5912]" />
            <span>Sao chép mã</span>
          </>
        )}
      </button>
    </div>
  );
}
