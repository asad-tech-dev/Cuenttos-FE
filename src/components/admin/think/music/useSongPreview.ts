"use client";

import { useEffect, useRef, useState } from "react";
import { Music } from "@/types/music";
import { songSrc } from "./musicPickerUtils";

/** Playback position of the loaded preview. */
export interface SongPreviewProgress {
  id: number;
  current: number;
  duration: number;
}

/**
 * Song previews for the music picker: one plays at a time, a paused preview
 * resumes where it stopped, and playback stops when the picker unmounts.
 */
export function useSongPreview() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // The song the current audio element belongs to, so a paused preview
  // resumes where it stopped instead of starting over.
  const audioSongIdRef = useRef<number | null>(null);
  const [previewId, setPreviewId] = useState<number | null>(null);
  // Playback position of the loaded preview, for the drawer's player.
  const [progress, setProgress] = useState<SongPreviewProgress | null>(null);

  const stopPreview = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    audioSongIdRef.current = null;
    setPreviewId(null);
    setProgress(null);
  };

  const pausePreview = () => {
    audioRef.current?.pause();
    setPreviewId(null);
  };

  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  const playPreview = async (song: Music) => {
    let audio = audioRef.current;
    if (!audio || audioSongIdRef.current !== song.id) {
      audio?.pause();
      const next = new Audio(songSrc(song.musicFile));
      const report = () => {
        if (audioRef.current !== next) return;
        const d = next.duration;
        setProgress({
          id: song.id,
          current: next.currentTime || 0,
          duration: Number.isFinite(d) && d > 0 ? d : song.length || 0,
        });
      };
      next.addEventListener("timeupdate", report);
      next.addEventListener("loadedmetadata", report);
      next.addEventListener("ended", () =>
        setPreviewId((id) => (id === song.id ? null : id)),
      );
      audioRef.current = next;
      audioSongIdRef.current = song.id;
      setProgress({ id: song.id, current: 0, duration: song.length || 0 });
      audio = next;
    }
    try {
      await audio.play();
      // Another preview may have started while this one was loading.
      if (audioRef.current === audio) setPreviewId(song.id);
    } catch (err) {
      console.error("Song preview failed:", err);
      if (audioRef.current === audio) setPreviewId(null);
    }
  };

  const togglePreview = (song: Music) => {
    if (previewId === song.id) {
      pausePreview();
      return;
    }
    void playPreview(song);
  };

  return {
    previewId,
    progress,
    stopPreview,
    playPreview,
    togglePreview,
  };
}
