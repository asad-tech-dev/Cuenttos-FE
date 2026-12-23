"use client";

import { ChevronRight, Music2, X } from "lucide-react";
import { Music } from "@/types/music";
import { IconArt, SongArtButton } from "./SongArt";

interface MusicFieldProps {
  songs: Music[];
  loaded: boolean;
  failed: boolean;
  /** The chosen song, if it's in the library. */
  selectedSong: Music | undefined;
  /** A song is chosen but is no longer in the library. */
  missingCurrent: boolean;
  previewId: number | null;
  onOpenDrawer: () => void;
  onRemove: () => void;
  onTogglePreview: (song: Music) => void;
}

/**
 * The field in the form: a loading/failed note, a "Select music" button, or
 * the chosen song with Change and Remove.
 */
export default function MusicField({
  songs,
  loaded,
  failed,
  selectedSong,
  missingCurrent,
  previewId,
  onOpenDrawer,
  onRemove,
  onTogglePreview,
}: MusicFieldProps) {
  if (!loaded) {
    return failed ? (
      <p className="rounded-[12px] border border-dashed border-light-gray bg-gray-5 px-4 py-4 text-[13px] leading-[20px] text-gray">
        Couldn&apos;t load the songs, so saving keeps the prompt&apos;s song as
        it is.
      </p>
    ) : (
      <div
        aria-label="Loading songs"
        className="h-[66px] animate-pulse rounded-[12px] bg-gray-6"
      />
    );
  }

  if (!selectedSong && !missingCurrent) {
    return (
      <button
        type="button"
        onClick={onOpenDrawer}
        className="group flex w-full items-center gap-3 rounded-[12px] border border-dashed border-violet/40 bg-light-violet/15 p-2.5 text-left transition-colors duration-200 hover:border-violet hover:bg-light-violet/35 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
      >
        <IconArt icon={<Music2 size={18} />} tone="violet" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[14px] font-semibold leading-[20px] text-violet">
            Select music
          </span>
          <span className="truncate text-[12px] leading-[18px] text-gray-7">
            {songs.length > 0
              ? `Choose from ${songs.length} ${songs.length === 1 ? "song" : "songs"}`
              : "No songs in the library yet"}
          </span>
        </span>
        <ChevronRight
          size={18}
          className="shrink-0 text-violet transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </button>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[12px] border border-violet/40 bg-light-violet/25 p-2.5">
      {selectedSong ? (
        <SongArtButton
          song={selectedSong}
          size="sm"
          playing={previewId === selectedSong.id}
          onTogglePreview={onTogglePreview}
        />
      ) : (
        <IconArt icon={<Music2 size={18} />} tone="violet" />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] font-semibold leading-[20px] text-subtle-black">
          {selectedSong ? selectedSong.name : "Current song"}
        </span>
        <span className="truncate text-[12px] leading-[18px] text-gray-7">
          {selectedSong
            ? previewId === selectedSong.id
              ? "Playing preview…"
              : selectedSong.artist
            : "No longer in the library"}
        </span>
      </span>
      <button
        type="button"
        onClick={onOpenDrawer}
        className="shrink-0 rounded-[8px] px-3 py-1.5 text-[13px] font-semibold text-violet transition-colors duration-200 hover:bg-light-violet cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
      >
        Change
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove song"
        title="Remove song"
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30"
      >
        <X size={15} />
      </button>
    </div>
  );
}
