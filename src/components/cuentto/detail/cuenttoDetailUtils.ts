import { readTokenClaims } from "@/lib/api/auth";

const HTML_PATTERN = /<\/?[a-z][\s\S]*>|&[a-z]+;|&#\d+;/i;

/** Whether a description holds rich-text HTML rather than plain text. */
export function looksLikeHtml(value?: string | null): boolean {
  return typeof value === "string" && HTML_PATTERN.test(value);
}

// `prose` (Tailwind Typography) restyles whatever tags the rich text editor
// produces — headings, lists, blockquotes, tables, code, images, etc. —
// instead of us hand-listing each tag Tailwind's preflight strips styling from.
export const HTML_FORMAT_CLASSES =
  "prose max-w-none text-[15px] sm:text-[16px] leading-[28px] sm:leading-[30px] text-black prose-headings:text-black prose-p:text-black prose-li:text-black prose-strong:text-black prose-blockquote:text-black prose-blockquote:border-violet prose-a:text-violet prose-a:break-words";

/**
 * Whether the stored access token decodes and its `exp` has not yet passed
 * (inclusive). Unlike `@/lib/api/auth`'s helpers, a token without a numeric
 * `exp` counts as invalid here.
 */
export function isStoredTokenValid(): boolean {
  const token = localStorage.getItem("authToken");
  if (!token) return false;
  try {
    const payload = readTokenClaims(token);
    return Number(payload.exp) * 1000 >= Date.now();
  } catch {
    return false;
  }
}

/**
 * Whether `token`'s `exp` lies strictly in the past. Throws if the token's
 * payload can't be decoded, so callers can treat it as invalid.
 */
export function isTokenExpired(token: string): boolean {
  const payload = readTokenClaims(token);
  return Number(payload.exp) * 1000 < Date.now();
}
