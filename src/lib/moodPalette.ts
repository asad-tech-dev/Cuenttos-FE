import { Mood } from "@/types/mood";

export interface MoodPalette {
  /** Pale background for cards and tags. */
  background: string;
  /** The dot on mood pills. */
  accent: string;
  /** Text on top of `background`. */
  text: string;
  /** "Not Sure" isn't a mood as such, so its dot is an empty ring. */
  ring: boolean;
}

const DEFAULT_BACKGROUND = "#EEEAFE";
const DEFAULT_ACCENT = "#5D4DBE";
const DEFAULT_TEXT = "#000000";
const RING_MOOD = "not sure";

function hexToRgb(hex: string): [number, number, number] | null {
  const match = hex.replace("#", "").match(/^([0-9a-f]{6})$/i);
  if (!match) return null;
  const int = parseInt(match[1], 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Darkens a pale color until it's legible as text or an icon, keeping its hue
// (colors already dark enough pass through unchanged).
function readableAccent(hex: string, maxLightness = 42): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const [h, s, l] = rgbToHsl(...rgb);
  if (l <= maxLightness) return hex;
  return hslToHex(h, s, maxLightness);
}

/**
 * The colors to draw a mood with. The API sends all three; a mood without the
 * newer two (an older API, or one created with only `color`) gets an accent
 * derived from its color, so nothing renders invisible.
 */
export function getMoodPalette(
  mood?: Partial<Omit<Mood, "id">> | null,
): MoodPalette {
  return {
    background: mood?.color || DEFAULT_BACKGROUND,
    accent:
      mood?.accentColor ||
      (mood?.color ? readableAccent(mood.color) : DEFAULT_ACCENT),
    text: mood?.textColor || DEFAULT_TEXT,
    ring: mood?.title?.trim().toLowerCase() === RING_MOOD,
  };
}
