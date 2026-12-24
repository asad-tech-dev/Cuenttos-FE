"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Music } from "@/types/music";
import MusicField from "./music/MusicField";
import MusicDrawer from "./music/MusicDrawer";
import { matchesSongQuery } from "./music/musicPickerUtils";
import { useSongPreview } from "./music/useSongPreview";

interface PromptMusicPickerProps {
  songs: Music[];
  loaded: boolean;
  failed: boolean;
  /** Selected song id as a string, "" for no song. */
  value: string;
  onChange: (value: string) => void;
}

/**
 * "Background music" for a Today's Prompt. The form shows just the chosen
 * song (or a "Select music" button); the library opens in a drawer with
 * search, a scrolling list and previews, so the form stays tidy however many
 * songs there are. The pick only applies on "Done" — closing the drawer any
 * other way leaves the song as it was. One preview plays at a time.
 */
export default function PromptMusicPicker({
  songs,
  loaded,
  failed,
  value,
  onChange,
}: PromptMusicPickerProps) {
  const { previewId, progress, stopPreview, playPreview, togglePreview } =
    useSongPreview();
  const [open, setOpen] = useState(false);
  // The drawer's pick until "Done".
  const [draft, setDraft] = useState(value);
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  // Picking a song in the drawer starts playing it; picking "No song"
  // (or the missing current song) stops the preview.
  const pickSong = (song: Music) => {
    setDraft(String(song.id));
    if (previewId !== song.id) void playPreview(song);
  };

  const pickNonSong = (next: string) => {
    setDraft(next);
    stopPreview();
  };

  const openDrawer = () => {
    setDraft(value);
    setQuery("");
    setOpen(true);
  };

  const closeDrawer = () => {
    stopPreview();
    setOpen(false);
  };

  const confirmDrawer = () => {
    onChange(draft);
    closeDrawer();
  };

  // Bring the picked song into view when the drawer opens on a long list.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLElement>('[aria-checked="true"]')
        ?.scrollIntoView?.({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const selectedSong = songs.find((s) => String(s.id) === value);
  // A song picked earlier that's no longer in the library stays selected,
  // so opening the editor never drops it by accident.
  const missingCurrent = loaded && value !== "" && !selectedSong;

  const q = query.trim().toLowerCase();
  const visibleSongs = useMemo(
    () => (q ? songs.filter((s) => matchesSongQuery(s, q)) : songs),
    [songs, q],
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-[13px] font-medium text-dark-gray">
        <span>Background music</span>
        <span className="text-[11px] font-normal text-gray-7">(optional)</span>
      </p>
      <div className="sm:max-w-[480px]">
        <MusicField
          songs={songs}
          loaded={loaded}
          failed={failed}
          selectedSong={selectedSong}
          missingCurrent={missingCurrent}
          previewId={previewId}
          onOpenDrawer={openDrawer}
          onRemove={() => {
            stopPreview();
            onChange("");
          }}
          onTogglePreview={togglePreview}
        />
      </div>
      <p className="text-[12px] leading-[18px] text-gray-7">
        Writing from this prompt starts with this song playing. Writers can
        still change it.
      </p>

      <MusicDrawer
        open={open}
        songs={songs}
        visibleSongs={visibleSongs}
        query={query}
        onQueryChange={setQuery}
        searching={Boolean(q)}
        value={value}
        missingCurrent={missingCurrent}
        draft={draft}
        previewId={previewId}
        progress={progress}
        listRef={listRef}
        onPickSong={pickSong}
        onPickNonSong={pickNonSong}
        onTogglePreview={togglePreview}
        onClose={closeDrawer}
        onConfirm={confirmDrawer}
      />
    </div>
  );
}
