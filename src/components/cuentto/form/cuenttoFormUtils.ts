import { Music } from "@/types/music";
import { ChallengeInfo, SelectedMusic } from "./cuenttoFormTypes";

// Fallback countdown: what the sprint was before challenges became
// admin-managed, and what a legacy ?challenge=5min link still means.
export const CHALLENGE_DURATION_SECONDS = 5 * 60;
// The built-in sprint's instructions (same copy as the Think page's default
// card), shown for a legacy ?challenge=5min link.
export const DEFAULT_CHALLENGE_INFO: ChallengeInfo = {
  title: "5-min sprint",
  description: "Write without stopping. Don't edit. Just flow.",
};

/** Formats the challenge countdown as `m:ss`. */
export function formatChallengeTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Darkens a hex colour (used for the check mark on a selected mood pill). */
export function getDarkerColor(hex?: string, factor = 0.55): string {
  if (!hex || !hex.startsWith("#")) return "#3B3363";
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c.split("").map((x) => x + x).join("");
  }
  if (c.length !== 6) return "#3B3363";
  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  r = Math.max(0, Math.floor(r * (1 - factor)));
  g = Math.max(0, Math.floor(g * (1 - factor)));
  b = Math.max(0, Math.floor(b * (1 - factor)));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/** Formats a song position or length as `m:ss`. */
export function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? "0" : ""}${sec}`;
}

/** Whole minutes needed to read `text`, at 200 words a minute. */
export function estimateReadingTime(text: string = ""): number {
  const trimmedText = text.trim();
  if (trimmedText.length === 0) return 0;
  const wordsPerMinute = 200;
  const words = trimmedText.split(/\s+/);
  return Math.ceil(words.length / wordsPerMinute);
}

/** The fields of a library song the composer keeps as its selection. */
export function toSelectedMusic(music: Music): SelectedMusic {
  return {
    id: music.id,
    name: music.name,
    musicFile: music.musicFile,
    albumArt: music.albumArt,
    artist: music.artist,
  };
}
