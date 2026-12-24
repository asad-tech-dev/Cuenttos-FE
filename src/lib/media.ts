import { API_URL } from "@/lib/api/client";

/** Shown wherever a user has no profile picture (or it fails to load). */
export const DEFAULT_AVATAR = "/default-avatar.png";

/** A file the backend serves from its uploads folder. */
export const uploadUrl = (file: string): string => `${API_URL}/uploads/${file}`;

/** A background-music track the backend serves. */
export const musicUrl = (file: string): string =>
  `${API_URL}/uploads/music/${file}`;

/**
 * A profile picture: absolute URLs are used as-is, bare file names come from
 * the uploads folder, and no picture means the default avatar.
 */
export const profilePictureUrl = (picture?: string | null): string =>
  picture
    ? picture.startsWith("http")
      ? picture
      : uploadUrl(picture)
    : DEFAULT_AVATAR;
