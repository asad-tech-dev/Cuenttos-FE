"use client";

import { Music2, Pause, Play } from "lucide-react";
import { Music } from "@/types/music";
import { coverSrc } from "./musicPickerUtils";

interface SongArtButtonProps {
  song: Music;
  size: "sm" | "md";
  /** Whether this song's preview is playing. */
  playing: boolean;
  onTogglePreview: (song: Music) => void;
}

/** A song's cover that plays or pauses its preview when pressed. */
export function SongArtButton({
  song,
  size,
  playing,
  onTogglePreview,
}: SongArtButtonProps) {
  const cover = coverSrc(song.albumArt);
  const box = size === "md" ? "h-[48px] w-[48px]" : "h-[44px] w-[44px]";
  return (
    <button
      type="button"
      onClick={() => onTogglePreview(song)}
      aria-label={`${playing ? "Pause" : "Play"} preview: ${song.name}`}
      aria-pressed={playing}
      className={`group/art relative ${box} shrink-0 overflow-hidden rounded-[10px] bg-light-violet cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/40`}
    >
      {cover ? (
        <img src={cover} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-violet">
          <Music2 size={18} />
        </span>
      )}
      <span
        className={`absolute inset-0 flex items-center justify-center bg-dark-violet/45 text-white transition-opacity duration-200 ${
          playing
            ? "opacity-100"
            : "opacity-0 group-hover/art:opacity-100 group-focus-visible/art:opacity-100"
        }`}
      >
        {playing ? (
          <Pause size={16} className="fill-current" />
        ) : (
          <Play size={16} className="fill-current" />
        )}
      </span>
    </button>
  );
}

interface IconArtProps {
  icon: React.ReactNode;
  tone: "muted" | "violet";
}

/** An icon tile the size of a song cover, for entries without a cover. */
export function IconArt({ icon, tone }: IconArtProps) {
  return (
    <span
      className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[10px] ${
        tone === "violet"
          ? "bg-light-violet text-violet"
          : "bg-gray-6 text-gray-7"
      }`}
    >
      {icon}
    </span>
  );
}
