import { ChevronLeft, ChevronRight } from "lucide-react";

interface AdminFeedbackPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

const buttonClass =
  "inline-flex items-center gap-1.5 h-[36px] px-4 rounded-full border border-light-gray bg-white text-[13px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2";

/** Previous / Next with "Page x of y"; hidden when everything fits on one page. */
export default function AdminFeedbackPagination({
  page,
  totalPages,
  onPageChange,
  disabled,
}: AdminFeedbackPaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Feedback pages"
      className="flex items-center justify-between gap-3"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
        className={buttonClass}
      >
        <ChevronLeft size={16} aria-hidden />
        Previous
      </button>
      <p className="text-[13px] font-medium text-gray tabular-nums">
        Page {page} of {totalPages}
      </p>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= totalPages}
        className={buttonClass}
      >
        Next
        <ChevronRight size={16} aria-hidden />
      </button>
    </nav>
  );
}
