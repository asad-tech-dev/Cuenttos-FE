import { Music } from "@/types/music";
import { musicUrl, uploadUrl } from "@/lib/media";

/** A song's cover image URL, or null when it has none. */
export const coverSrc = (albumArt?: string | null) =>
  albumArt ? uploadUrl(albumArt) : null;

/** The playable URL of a song file. */
export const songSrc = musicUrl;

/** Seconds as m:ss (0:00 for anything unusable). */
export const formatTime = (seconds: number): string => {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const min = Math.floor(safe / 60);
  const sec = Math.floor(safe % 60);
  return `${min}:${sec < 10 ? "0" : ""}${sec}`;
};

/** Whether a song's name or artist contains the (lower-cased) query. */
export const matchesSongQuery = (song: Music, query: string) =>
  song.name.toLowerCase().includes(query) ||
  (song.artist ?? "").toLowerCase().includes(query);
