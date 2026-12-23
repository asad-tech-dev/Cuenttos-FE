import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchGroupDetail, fetchMyCircles } from "@/lib/api/group";
import { getCurrentUserId } from "@/lib/api/auth";
import { splitCircles } from "@/lib/circles";
import { Group, GroupDetail } from "@/types/group";

/**
 * Loads the signed-in user's circles plus each one's creator and members,
 * split into the ones they made and the ones they joined.
 */
export function useCirclesList() {
  const [userId, setUserId] = useState<number | null>(null);
  const [circles, setCircles] = useState<Group[]>([]);
  const [details, setDetails] = useState<Record<number, GroupDetail>>({});
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setUserId(getCurrentUserId());
  }, []);

  const load = useCallback(async () => {
    try {
      setError(null);
      const list = await fetchMyCircles();
      setCircles(list);
      setDetailsLoading(true);
      // Creator and members for each card. One failing only leaves that card
      // without them.
      const results = await Promise.allSettled(
        list.map((c) => fetchGroupDetail(c.id)),
      );
      const next: Record<number, GroupDetail> = {};
      results.forEach((result, i) => {
        if (result.status === "fulfilled") next[list[i].id] = result.value;
      });
      setDetails(next);
      setDetailsLoading(false);
    } catch {
      setError("Could not load your circles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const { mine, joined } = useMemo(
    () => splitCircles(circles, userId),
    [circles, userId],
  );

  const showSkeleton = loading && circles.length === 0;

  // Everyone in the circles you made, each counted once.
  const peopleCount = useMemo(() => {
    const ids = new Set<number>();
    for (const circle of mine) {
      for (const m of details[circle.id]?.members ?? []) {
        if (m.user.id !== userId) ids.add(m.user.id);
      }
    }
    return ids.size;
  }, [mine, details, userId]);

  return {
    mine,
    joined,
    details,
    detailsLoading,
    error,
    refreshing,
    showSkeleton,
    peopleCount,
    load,
    refresh,
  };
}
