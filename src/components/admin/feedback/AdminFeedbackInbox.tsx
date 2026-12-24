"use client";

import { useRef } from "react";
import { Inbox, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AdminFeedbackCard from "./AdminFeedbackCard";
import AdminFeedbackFilters from "./AdminFeedbackFilters";
import AdminFeedbackPagination from "./AdminFeedbackPagination";
import AdminFeedbackStats from "./AdminFeedbackStats";
import DeleteFeedbackDialog from "./DeleteFeedbackDialog";
import { useAdminFeedback } from "./useAdminFeedback";
import { useDeleteFeedback } from "./useDeleteFeedback";

function FeedbackSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          className="flex flex-col gap-4 rounded-[16px] border border-light-gray bg-white p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full bg-light-violet" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-28 bg-light-violet" />
              <Skeleton className="h-3 w-40 bg-light-violet" />
            </div>
          </div>
          <Skeleton className="h-6 w-48 rounded-full bg-light-violet" />
          <Skeleton className="h-3 w-full bg-light-violet" />
          <Skeleton className="h-3 w-2/3 bg-light-violet" />
        </div>
      ))}
    </div>
  );
}

/** The admin feedback page's body: totals, filters, the list and paging. */
export default function AdminFeedbackInbox() {
  const {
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
  } = useAdminFeedback();
  const removal = useDeleteFeedback(removeItem);
  const filtered = category !== null || rating !== null;
  const topRef = useRef<HTMLDivElement>(null);

  // The app scrolls inside the page body, not the window, so bring the top
  // of the list into view rather than scrolling the window.
  const changePage = (next: number) => {
    setPage(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={topRef} className="flex flex-col gap-6 scroll-mt-[80px]">
      {data && <AdminFeedbackStats summary={data.summary} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <AdminFeedbackFilters
            category={category}
            onCategoryChange={setCategory}
            rating={rating}
            onRatingChange={setRating}
            counts={data?.summary.byCategory}
            total={data?.summary.total}
          />
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          aria-label="Refresh feedback"
          className="inline-flex shrink-0 items-center justify-center gap-2 h-[36px] px-4 rounded-full border border-light-gray text-[12px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[16px] border border-red/40 bg-red/5 px-5 py-4">
          <p className="text-[14px] text-dark-red">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="shrink-0 inline-flex items-center justify-center h-[38px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : loading && (!data || data.feedback.length === 0) ? (
        // Also while refetching an emptied page (e.g. its last card was just
        // deleted), so "No feedback yet" never flashes up by mistake.
        <FeedbackSkeleton />
      ) : data && data.feedback.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-[20px] border border-dashed border-light-gray bg-gray-5 px-6 py-16">
          <div className="flex items-center justify-center w-[72px] h-[72px] rounded-full bg-light-violet">
            <Inbox size={28} className="text-violet" aria-hidden />
          </div>
          <h2 className="mt-6 text-[20px] font-semibold text-dark-violet">
            {filtered ? "No feedback matches these filters" : "No feedback yet"}
          </h2>
          <p className="mt-2 max-w-[420px] text-[14px] leading-[22px] text-gray">
            {filtered
              ? "Try another topic or rating."
              : "When users send feedback from the Feedback page, it will show up here."}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setCategory(null);
                setRating(null);
              }}
              className="mt-6 inline-flex items-center justify-center h-[44px] px-6 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : data ? (
        <div
          className={`flex flex-col gap-3 transition-opacity duration-200 ${
            loading ? "opacity-60" : ""
          }`}
          aria-busy={loading}
        >
          {data.feedback.map((item) => (
            <AdminFeedbackCard
              key={item.id}
              item={item}
              onDelete={removal.requestDelete}
            />
          ))}
          <div className="pt-2">
            <AdminFeedbackPagination
              page={page}
              totalPages={data.pagination.totalPages}
              onPageChange={changePage}
              disabled={loading}
            />
          </div>
        </div>
      ) : null}

      <DeleteFeedbackDialog
        item={removal.pending}
        deleting={removal.deleting}
        onCancel={removal.cancelDelete}
        onConfirm={removal.confirmDelete}
      />
    </div>
  );
}
