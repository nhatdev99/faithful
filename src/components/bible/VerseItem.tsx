"use client";

import React, { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Heart, ListChecks, Share2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerseItemProps {
  verse: {
    verse: number;
    text: string;
  };
  bookId: string;
  chapter: number;
  isHighlighted: boolean;
  isSelected: boolean;
  isSelectionMode: boolean;
  enableTapToSelect?: boolean;
  onToggleSelection: (verseNumber: number) => void;
  onSave: (verseNumber: number, text: string) => Promise<{ success: boolean; error?: string }>;
  onQuote: (verseNumber: number, text: string) => void;
}

export const VerseItem: React.FC<VerseItemProps> = ({
  verse,
  isHighlighted,
  isSelected,
  isSelectionMode,
  enableTapToSelect = false,
  onToggleSelection,
  onSave,
  onQuote,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSaving || saved) return;
    
    setIsSaving(true);
    const result = await onSave(verse.verse, verse.text);
    setIsSaving(false);

    if (result?.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleToggleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSelection(verse.verse);
  };

  const handleQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuote(verse.verse, verse.text);
  };
  const canTapSelect = isSelectionMode || enableTapToSelect;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            id={`v-${verse.verse}`}
            onClick={canTapSelect ? handleToggleSelect : undefined}
            className={cn(
              "relative inline transition-all duration-300 rounded-sm px-0.5 cursor-default group",
              isHighlighted && "bg-secondary/30 shadow-[0_0_10px_rgba(var(--color-secondary-rgb),0.2)]",
              isSelected && "bg-secondary/40 ring-1 ring-secondary/50",
              canTapSelect && "hover:bg-primary/10 cursor-pointer"
            )}
          >
            <sup className={cn(
              "text-[0.6em] font-bold mr-1 select-none transition-colors",
              isSelected || isHighlighted ? "text-primary" : "text-secondary/70"
            )}>
              {verse.verse}
            </sup>
            <span className={cn(
              "transition-colors",
              isSelected && "text-primary font-medium"
            )}>
              {verse.text}{' '}
            </span>
            
            {/* Selection indicator dots if needed */}
            {isSelected && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full shadow-sm" />
            )}
          </span>
        </TooltipTrigger>
        
        {!isSelectionMode && !enableTapToSelect && (
          <TooltipContent 
            side="top" 
            className="flex items-center gap-1 p-1 bg-surface-container-high border-outline-variant/30 shadow-xl animate-in zoom-in-95"
            sideOffset={8}
          >
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={cn(
                "p-2 rounded-md transition-all flex items-center gap-1.5 hover:bg-primary/10 group/btn",
                saved ? "text-primary" : "text-on-surface-variant hover:text-primary"
              )}
            >
              {saved ? <Check size={16} /> : <Heart size={16} className={isSaving ? "animate-pulse" : ""} />}
              <span className="text-[10px] font-bold uppercase tracking-wider pr-1">Lưu</span>
            </button>
            
            <div className="w-px h-4 bg-outline-variant/30 mx-0.5" />
            
            <button
              onClick={handleToggleSelect}
              className="p-2 rounded-md transition-all flex items-center gap-1.5 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 group/btn"
            >
              <ListChecks size={16} />
              <span className="text-[10px] font-bold uppercase tracking-wider pr-1">Chọn nhiều</span>
            </button>
            
            <div className="w-px h-4 bg-outline-variant/30 mx-0.5" />
            
            <button
              onClick={handleQuote}
              className="p-2 rounded-md transition-all flex items-center gap-1.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 group/btn"
            >
              <Share2 size={16} />
              <span className="text-[10px] font-bold uppercase tracking-wider pr-1">Trích dẫn</span>
            </button>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
};
