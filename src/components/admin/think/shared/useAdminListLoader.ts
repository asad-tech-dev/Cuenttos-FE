"use client";

import { useCallback, useEffect, useState } from "react";
import { describeThinkApiError } from "@/lib/api/think";

/**
 * Loads an admin list on mount and exposes `load` to refresh it.
 *
 * `fetcher` and `onLoaded` must be stable (module functions or memoized
 * callbacks), otherwise `load` changes every render and re-fires the fetch.
 */
export function useAdminListLoader<T>(
  fetcher: () => Promise<T>,
  onLoaded: (data: T) => void,
  errorFallback: string,
) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    // `loading` only gates the first paint (see the skeleton check in each
    // manager), so a refresh after a change never swaps the list out for
    // skeletons.
    setLoading(true);
    setError(null);
    try {
      const data = await fetcher();
      onLoaded(data);
    } catch (err) {
      console.error(err);
      setError(describeThinkApiError(err, errorFallback));
    } finally {
      setLoading(false);
    }
  }, [fetcher, onLoaded, errorFallback]);

  useEffect(() => {
    load();
  }, [load]);

  return { loading, error, load };
}
