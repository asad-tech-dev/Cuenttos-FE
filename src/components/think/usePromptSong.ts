"use client";

import { useEffect, useState } from "react";
import { fetchMusics } from "@/lib/api/music";
import { Music } from "@/types/music";

/**
 * The song the admin picked for today's written prompt, shown on the card.
 * The prompt only carries its id, so the name comes from the same song list
 * Create Cuentto uses -- fetched only when a prompt actually has a song, and
 * once per visit (a new day's prompt reuses it). A song that's gone or a
 * list that can't load just means no song line, never a broken card.
 */
export function usePromptSong(promptMusicId: number | null): Music | null {
  const [musics, setMusics] = useState<Music[] | null>(null);
  useEffect(() => {
    if (promptMusicId == null || musics) return;
    let cancelled = false;
    fetchMusics()
      .then((list) => {
        if (!cancelled) setMusics(Array.isArray(list) ? list : []);
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [promptMusicId, musics]);
  return promptMusicId == null
    ? null
    : (musics?.find((song) => song.id === promptMusicId) ?? null);
}
