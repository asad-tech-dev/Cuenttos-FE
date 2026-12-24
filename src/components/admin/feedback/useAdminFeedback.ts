import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  AdminFeedbackPage,
  fetchAdminFeedback,
} from "@/lib/api/adminFeedback";
import { FeedbackCategory } from "@/lib/schemas/feedback";

const LOAD_FAILED = "We couldn't load feedback. Please try again.";

/**
 * The admin feedback list: the current page and filters, and the data for
 * them. A filter change goes back to page 1; a slower, older response never
 * overwrites a newer one.
 */
export function useAdminFeedback() {
  const [page, setPage] = useState(1);
  const [category, setCategoryState] = useState<FeedbackCategory | null>(null);
  const [rating, setRatingState] = useState<number | null>(null);
  const [data, setData] = useState<AdminFeedbackPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchAdminFeedback({ page, category, rating }, controller.signal)
      .then((result) => {
        // Past the last page (e.g. after a filter narrowed it): show the last.
        if (page > result.pagination.totalPages) {
          setPage(result.pagination.totalPages);
          return;
        }
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (axios.isCancel(err)) return;
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.message || LOAD_FAILED
            : LOAD_FAILED,
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [page, category, rating, reloadKey]);

  const setCategory = useCallback((value: FeedbackCategory | null) => {
    setCategoryState(value);
    setPage(1);
  }, []);
  const setRating = useCallback((value: number | null) => {
    setRatingState(value);
    setPage(1);
  }, []);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  // After a delete: drop the card at once, then refetch so the totals, the
  // paging and the rest of the page catch up.
  const removeItem = useCallback(
    (id: number) => {
      setData((current) =>
        current
          ? {
              ...current,
              feedback: current.feedback.filter((item) => item.id !== id),
            }
          : current,
      );
      reload();
    },
    [reload],
  );

  return {
    data,
    loading,
    error,
    page,
    setPage,
    category,
    setCategory,
    rating,
    setRating,
    reload,
    removeItem,
  };
}
