"use client";

import { CalendarDays, Music2, Pencil, Repeat, Trash2 } from "lucide-react";
import { ThinkPrompt } from "@/types/think";
import { Music } from "@/types/music";
import Toggle from "@/components/common/Toggle";

interface ThinkPromptCardProps {
  prompt: ThinkPrompt;
  /** Whether this is the prompt Think is showing today. */
  isLive: boolean;
  /** The prompt's background song, if it has one in the library. */
  song: Music | undefined;
  /** Whether this prompt's on/off switch is waiting on the server. */
  toggling: boolean;
  onToggle: (prompt: ThinkPrompt, next: boolean) => void;
  onEdit: (prompt: ThinkPrompt) => void;
  onDelete: (prompt: ThinkPrompt) => void;
}

/** One Today's Prompt in the admin list: text, date/rotation, song and actions. */
export default function ThinkPromptCard({
  prompt,
  isLive,
  song,
  toggling,
  onToggle,
  onEdit,
  onDelete,
}: ThinkPromptCardProps) {
  return (
    <li
      className={`flex flex-col gap-3 rounded-[12px] border bg-white px-4 py-3.5 transition-colors duration-200 ${
        isLive
          ? "border-violet/40 bg-light-violet/20"
          : "border-light-gray hover:border-violet/40"
      }`}
    >
      <p
        className={`text-[14px] font-medium leading-[21px] break-words ${
          prompt.isActive ? "text-subtle-black" : "text-gray-7"
        }`}
      >
        {prompt.text}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {prompt.scheduledFor ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-6 px-3 py-1 text-[11px] font-semibold tabular-nums text-dark-gray">
              <CalendarDays size={12} />
              {prompt.scheduledFor}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-6 px-3 py-1 text-[11px] font-semibold text-dark-gray">
              <Repeat size={12} />
              Rotation
            </span>
          )}
          {song && (
            <span className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full bg-gray-6 px-3 py-1 text-[11px] font-semibold text-dark-gray">
              <Music2 size={12} className="shrink-0" />
              <span className="truncate">{song.name}</span>
            </span>
          )}
          {isLive && (
            <span className="rounded-full bg-violet px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
              On Think today
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span
            className={`mr-1 hidden text-[11px] font-semibold uppercase tracking-[0.06em] sm:inline ${
              prompt.isActive ? "text-violet" : "text-gray-7"
            }`}
          >
            {prompt.isActive ? "On" : "Off"}
          </span>
          <Toggle
            checked={prompt.isActive}
            loading={toggling}
            onChange={(next) => onToggle(prompt, next)}
            size="sm"
            ariaLabel={`Switch ${prompt.isActive ? "off" : "on"}: ${prompt.text}`}
          />
          <button
            type="button"
            onClick={() => onEdit(prompt)}
            aria-label={`Edit prompt: ${prompt.text}`}
            className="ml-1 flex h-[28px] w-[28px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-light-violet hover:text-violet focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30 cursor-pointer"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(prompt)}
            aria-label={`Delete prompt: ${prompt.text}`}
            className="flex h-[28px] w-[28px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30 cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </li>
  );
}
