"use client";

import { useEffect, useState } from "react";
import { getCurrentUserId } from "@/lib/api/auth";
import { fetchUserProfile } from "@/lib/api/profile";

/**
 * Your URL-safe username slug, for signing shared links (`?from=`). Until it
 * loads — or if it can't — links fall back to the username in the token.
 */
export function useSharerSlug(): string | null {
  const [sharerSlug, setSharerSlug] = useState<string | null>(null);

  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId === null) return;
    let cancelled = false;
    fetchUserProfile(userId)
      .then((profile) => {
        if (!cancelled && profile?.usernameSlug) {
          setSharerSlug(profile.usernameSlug);
        }
      })
      .catch(() => {
        // Not critical: the username fallback still signs the link.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return sharerSlug;
}
