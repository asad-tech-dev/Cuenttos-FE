"use client";

import { Music2, Search, VolumeX } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Music } from "@/types/music";
import { IconArt, SongArtButton } from "./SongArt";
import SongOptionRow from "./SongOptionRow";
import SelectedSongPlayer from "./SelectedSongPlayer";
import { SongPreviewProgress } from "./useSongPreview";

interface MusicDrawerProps {
  open: boolean;
  songs: Music[];
  /** The songs matching the search (all of them when not searching). */
  visibleSongs: Music[];
  /** The search box's raw text. */
  query: string;
  onQueryChange: (query: string) => void;
  /** Whether a (non-blank) search is applied. */
  searching: boolean;
  /** The form's current value, kept as an option when it's missing. */
  value: string;
  missingCurrent: boolean;
  /** The drawer's pick until "Done". */
  draft: string;
  previewId: number | null;
  progress: SongPreviewProgress | null;
  listRef: React.RefObject<HTMLDivElement | null>;
  onPickSong: (song: Music) => void;
  onPickNonSong: (value: string) => void;
  onTogglePreview: (song: Music) => void;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * The song library drawer: search, a scrolling list with previews, a player
 * for the picked song and Cancel/Done.
 */
export default function MusicDrawer({
  open,
  songs,
  visibleSongs,
  query,
  onQueryChange,
  searching,
  value,
  missingCurrent,
  draft,
  previewId,
  progress,
  listRef,
  onPickSong,
  onPickNonSong,
  onTogglePreview,
  onClose,
  onConfirm,
}: MusicDrawerProps) {
  const draftSong = songs.find((s) => String(s.id) === draft);
  const draftPlaying = !!draftSong && previewId === draftSong.id;
  const draftProgress =
    draftSong && progress?.id === draftSong.id ? progress : null;

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="right"
        className="!w-full !max-w-none sm:!w-[480px] gap-0 border-light-gray bg-white p-0"
      >
        {/* Header */}
        <div className="shrink-0 px-5 pt-6 pb-4 pr-14 sm:px-7 sm:pt-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-violet">
            Background music
          </p>
          <SheetTitle className="mt-1.5 text-[20px] font-semibold leading-[28px] text-subtle-black">
            Select music
          </SheetTitle>
          <SheetDescription className="mt-1 text-[13px] leading-[20px] text-gray">
            Writing from this prompt starts with this song playing. Tap a
            cover to preview.
          </SheetDescription>
        </div>

        {/* Search */}
        <div className="shrink-0 px-5 pb-3 sm:px-7">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-7"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              placeholder="Search songs or artists"
              aria-label="Search songs"
              className="h-[44px] w-full rounded-[10px] border border-light-gray bg-white pl-10 pr-3 text-[15px] text-subtle-black placeholder-gray-7 outline-none transition-colors duration-200 focus:border-violet focus:ring-2 focus:ring-violet/15"
            />
          </div>
          <p className="mt-2 text-[12px] text-gray-7 tabular-nums">
            {searching
              ? `${visibleSongs.length} of ${songs.length} songs`
              : `${songs.length} ${songs.length === 1 ? "song" : "songs"}`}
          </p>
        </div>

        {/* List — the only part that scrolls */}
        <div
          ref={listRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain border-t border-light-gray px-3 py-3 sm:px-5"
        >
          <ul role="radiogroup" aria-label="Songs" className="flex flex-col gap-1">
            {!searching && (
              <SongOptionRow
                key="none"
                selected={draft === ""}
                onSelect={() => onPickNonSong("")}
                art={<IconArt icon={<VolumeX size={18} />} tone="muted" />}
                title="No song"
                subtitle="Writers pick their own"
              />
            )}
            {!searching && missingCurrent && (
              <SongOptionRow
                key="current"
                selected={draft === value}
                onSelect={() => onPickNonSong(value)}
                art={<IconArt icon={<Music2 size={18} />} tone="violet" />}
                title="Current song"
                subtitle="No longer in the library"
              />
            )}
            {visibleSongs.map((song) => (
              <SongOptionRow
                key={String(song.id)}
                selected={draft === String(song.id)}
                onSelect={() => onPickSong(song)}
                art={
                  <SongArtButton
                    song={song}
                    size="md"
                    playing={previewId === song.id}
                    onTogglePreview={onTogglePreview}
                  />
                }
                title={song.name}
                subtitle={previewId === song.id ? "Playing preview…" : song.artist}
              />
            ))}
          </ul>
          {searching && visibleSongs.length === 0 && (
            <p className="px-2 py-8 text-center text-[14px] text-gray">
              No songs match &ldquo;{query.trim()}&rdquo;.
            </p>
          )}
          {!searching && songs.length === 0 && (
            <p className="px-2 py-8 text-center text-[14px] text-gray">
              No songs in the library yet.
            </p>
          )}
        </div>

        {draftSong && (
          <SelectedSongPlayer
            song={draftSong}
            progress={draftProgress}
            playing={draftPlaying}
            onClear={() => onPickNonSong("")}
            onTogglePlay={() => onTogglePreview(draftSong)}
          />
        )}

        {/* Footer */}
        <div className="shrink-0 flex flex-col gap-3 border-t border-light-gray bg-white px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="min-w-0 truncate text-[13px] text-gray">
            {draftSong ? (
              <>
                Selected:{" "}
                <span className="font-semibold text-violet">{draftSong.name}</span>
              </>
            ) : draft !== "" ? (
              "Selected: current song"
            ) : (
              "No song selected"
            )}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-[44px] flex-1 items-center justify-center rounded-[10px] border border-light-gray px-5 text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer sm:flex-none"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex h-[44px] flex-1 items-center justify-center rounded-[10px] bg-violet px-6 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 cursor-pointer sm:flex-none"
            >
              Done
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
