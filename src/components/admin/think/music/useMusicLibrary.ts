"use client";

import { useEffect, useState } from "react";
import { Music } from "@/types/music";
import { fetchMusics } from "@/lib/api/music";

/**
 * The song library for the "Background music" picker. Until it loads (or
 * if it can't), the picker is disabled and saves leave the song as it is.
 */
export function useMusicLibrary() {
  const [musics, setMusics] = useState<Music[]>([]);
  const [musicsLoaded, setMusicsLoaded] = useState(false);
  const [musicsFailed, setMusicsFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMusics()
      .then((list) => {
        if (!active) return;
        setMusics(list ?? []);
        setMusicsLoaded(true);
      })
      .catch((err) => {
        console.error(err);
        if (active) setMusicsFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return { musics, musicsLoaded, musicsFailed };
}
