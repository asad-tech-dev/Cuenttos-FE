"use client";

import { Music2, Pause } from "lucide-react";
import { Music } from "@/types/music";
import { CloseIcon, PlayIcon } from "@/components/icons";
import { coverSrc, formatTime } from "./musicPickerUtils";
import { SongPreviewProgress } from "./useSongPreview";

interface SelectedSongPlayerProps {
  song: Music;
  /** Playback position, when this song's preview is loaded. */
  progress: SongPreviewProgress | null;
  playing: boolean;
  onClear: () => void;
  onTogglePlay: () => void;
}

/** Now playing — the picked song, just above the drawer's footer. */
export default function SelectedSongPlayer({
  song,
  progress,
  playing,
  onClear,
  onTogglePlay,
}: SelectedSongPlayerProps) {
  const cover = coverSrc(song.albumArt);
  return (
    <div className="shrink-0 border-t border-light-gray px-5 pt-5 pb-4 sm:px-7">
      <div className="flex flex-row" aria-label="Selected song player">
        {cover ? (
          <img
            src={cover}
            alt="music cover"
            className="h-[65px] w-[65px] shrink-0 rounded-tl-[4px] rounded-bl-[4px] object-cover object-center"
          />
        ) : (
          <span className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-tl-[4px] rounded-bl-[4px] bg-light-violet text-violet">
            <Music2 size={22} />
          </span>
        )}
        <div className="relative flex min-w-0 flex-1 justify-between gap-3 rounded-tr-[4px] rounded-br-[4px] bg-violet-4 px-[20px]">
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear selected song"
            title="Clear selected song"
            className="absolute -right-3 -top-3 cursor-pointer rounded-full text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30"
          >
            <CloseIcon width={23} height={23} />
          </button>
          <div className="absolute bottom-0 left-0 h-[6px] w-full overflow-hidden rounded-br-[4px] bg-violet-2">
            <div
              className="h-full bg-violet-3 transition-all"
              style={{
                width: `${
                  progress && progress.duration > 0
                    ? Math.min(100, (progress.current / progress.duration) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="flex min-w-0 flex-col justify-center">
            <p className="truncate text-[14px] font-medium text-dark-violet">
              {song.artist ? `${song.name} - ${song.artist}` : song.name}
            </p>
            <span className="text-[12px] font-medium text-gray-8 tabular-nums">
              {formatTime(progress?.current ?? 0)} /{" "}
              {formatTime(progress?.duration ?? song.length ?? 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={`${playing ? "Pause" : "Play"} selected song: ${song.name}`}
            className="flex shrink-0 cursor-pointer items-center text-dark-violet focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
          >
            {playing ? (
              <Pause size={26} stroke="none" className="fill-current" />
            ) : (
              <PlayIcon width={18} height={18} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
