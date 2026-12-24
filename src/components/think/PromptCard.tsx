"use client";

import { ArrowRight } from "lucide-react";
import { ShareIcon } from "@/components/icons";
import ClampedText from "@/components/common/ClampedText";
import { MoodPalette } from "@/lib/moodPalette";

interface PromptCardProps {
  /** The question group's title, shown as the card's eyebrow. */
  title: string;
  questionText: string;
  palette: MoodPalette;
  onShare: () => void;
  onOpen: () => void;
}

/** One mood-tinted prompt card in the Think grid, with share / start actions. */
export default function PromptCard({
  title,
  questionText,
  palette,
  onShare,
  onOpen,
}: PromptCardProps) {
  const accent = palette.text;
  return (
    <div
      className="relative flex flex-col justify-between gap-6 rounded-[20px] border border-black/[0.06] p-5 min-h-[150px]"
      style={{ backgroundColor: palette.background }}
    >
      <div className="flex flex-col gap-2">
        <ClampedText
          text={title}
          className="text-[11px] font-bold tracking-[0.1em] uppercase"
          style={{ color: accent }}
        />
        <ClampedText
          text={questionText}
          className="text-[14px] leading-[20px] text-subtle-black"
        />
      </div>
      <div className="self-end flex flex-row items-center gap-2">
        <button
          type="button"
          onClick={onShare}
          aria-label={`Share prompt: ${title}`}
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
          style={{ backgroundColor: `${accent}26`, color: accent }}
        >
          <ShareIcon width={12} height={15} />
        </button>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Start writing: ${title}`}
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
          style={{ backgroundColor: `${accent}26` }}
        >
          <ArrowRight size={16} style={{ color: accent }} />
        </button>
      </div>
    </div>
  );
}
