import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { fetchGroupCuenttos, fetchGroupDetail } from "@/lib/api/group";
import { getCurrentUserId } from "@/lib/api/auth";
import { GroupDetail } from "@/types/group";
import { Cuentto } from "@/types/cuentto";

/** Why a circle couldn't be shown. */
export type CircleLoadError = "not-found" | "no-access" | "failed";

/** The HTTP status of a failed request, when it got a response. */
const statusOf = (reason: unknown) =>
  axios.isAxiosError(reason) ? reason.response?.status : undefined;

/**
 * Loads one circle and the Cuenttos shared with it, telling apart a circle
 * that doesn't exist, one the user was removed from and a network failure.
 */
export function useCircleDetail(circleId: number) {
  const [userId, setUserId] = useState<number | null>(null);
  const [circle, setCircle] = useState<GroupDetail | null>(null);
  const [cuenttos, setCuenttos] = useState<Cuentto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<CircleLoadError | null>(null);
  const [cuenttosFailed, setCuenttosFailed] = useState(false);

  useEffect(() => {
    setUserId(getCurrentUserId());
  }, []);

  const load = useCallback(async () => {
    if (!Number.isInteger(circleId) || circleId <= 0) {
      setLoadError("not-found");
      setLoading(false);
      return;
    }
    const [detailResult, cuenttosResult] = await Promise.allSettled([
      fetchGroupDetail(circleId),
      fetchGroupCuenttos(circleId),
    ]);
    if (detailResult.status === "rejected") {
      const status = statusOf(detailResult.reason);
      setLoadError(status === 404 || status === 400 ? "not-found" : "failed");
      setLoading(false);
      return;
    }
    setCircle(detailResult.value);
    if (cuenttosResult.status === "fulfilled") {
      setCuenttos(cuenttosResult.value);
      setCuenttosFailed(false);
      setLoadError(null);
    } else {
      const status = statusOf(cuenttosResult.reason);
      // Only members may open a circle; someone removed from it gets 403.
      if (status === 403) setLoadError("no-access");
      else {
        setCuenttosFailed(true);
        setLoadError(null);
      }
    }
    setLoading(false);
  }, [circleId]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Loads the whole circle again, showing the loading state meanwhile. */
  const retry = () => {
    setLoading(true);
    void load();
  };

  /** Drops a Cuentto its author just deleted from the list. */
  const removeCuentto = (id: number) =>
    setCuenttos((prev) => prev.filter((c) => c.id !== id));

  return {
    userId,
    circle,
    cuenttos,
    loading,
    loadError,
    cuenttosFailed,
    load,
    retry,
    removeCuentto,
  };
}
