"use client";

import { Star, PenLine, Music as MusicIcon } from "lucide-react";
import { ShareIcon } from "@/components/icons";
import ClampedText from "@/components/common/ClampedText";
import { Music } from "@/types/music";

interface TodaysPromptCardProps {
  /** The prompt's text, shown in quotes. */
  text: string;
  /** Background song for an admin-written prompt; null hides the pill. */
  song: Music | null;
  onStartWriting: () => void;
  onShare: () => void;
}

/** The violet "Today's Prompt" hero card on the Think page. */
export default function TodaysPromptCard({
  text,
  song,
  onStartWriting,
  onShare,
}: TodaysPromptCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-dark-gray text-[12px] font-semibold tracking-[0.12em] uppercase">
        Today&apos;s Prompt
      </p>
      <div className="relative overflow-hidden rounded-[24px] bg-violet px-6 sm:px-10 py-8 sm:py-10 flex flex-col gap-8">
        <div
          aria-hidden
          className="absolute -top-10 -right-10 w-[180px] h-[180px] rounded-full bg-white/10"
        />
        <div
          aria-hidden
          className="absolute -bottom-16 right-10 w-[220px] h-[220px] rounded-full bg-white/5"
        />
        <div className="relative z-10 flex flex-col gap-5">
          {/* The prompt's song sits beside "Daily pick" as a matching
              pill; without one the row is just "Daily pick", as before.
              On a narrow screen a long name wraps under it and is cut
              off with an ellipsis rather than overflowing the card. */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 w-fit shrink-0 bg-white/15 text-white text-[12px] font-semibold px-3 py-1.5 rounded-full">
              <Star size={12} className="fill-white text-white" />
              Daily pick
            </span>
            {song && (
              <span
                data-testid="todays-prompt-song"
                title={song.artist ? `${song.name} · ${song.artist}` : song.name}
                className="inline-flex items-center gap-1.5 min-w-0 max-w-full bg-white/15 text-white text-[12px] font-semibold px-3 py-1.5 rounded-full"
              >
                <MusicIcon size={12} aria-hidden className="shrink-0" />
                <span className="sr-only">Background music: </span>
                <span className="truncate">{song.name}</span>
              </span>
            )}
          </div>
          <ClampedText
            text={`"${text}"`}
            className="text-white text-[22px] sm:text-[28px] leading-[30px] sm:leading-[36px] font-medium max-w-[640px]"
          />
        </div>
        <div className="relative z-10 flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex flex-row items-center gap-3">
            <button
              type="button"
              onClick={onStartWriting}
              className="inline-flex items-center gap-2 h-[44px] px-6 rounded-[100px] bg-white text-violet text-[14px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <PenLine size={16} />
              Start writing
            </button>
            <button
              type="button"
              onClick={onShare}
              aria-label="Share prompt"
              className="shrink-0 w-[38px] h-[38px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer transition-colors"
            >
              <ShareIcon width={14} height={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
