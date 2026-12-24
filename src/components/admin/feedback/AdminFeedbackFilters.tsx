import { ChevronDown } from "lucide-react";
import { FeedbackCategory } from "@/lib/schemas/feedback";
import {
  CATEGORY_OPTIONS,
  RATING_OPTIONS,
} from "@/components/feedback/feedbackOptions";

interface AdminFeedbackFiltersProps {
  category: FeedbackCategory | null;
  onCategoryChange: (value: FeedbackCategory | null) => void;
  rating: number | null;
  onRatingChange: (value: number | null) => void;
  /** Counts per category across all feedback, shown on each chip. */
  counts?: Record<FeedbackCategory, number>;
  total?: number;
}

const chipClass = (active: boolean) =>
  `inline-flex shrink-0 items-center gap-1.5 h-[36px] px-4 rounded-full border text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2 ${
    active
      ? "border-violet bg-violet text-white"
      : "border-light-gray bg-white text-dark-gray hover:border-violet-2 hover:text-subtle-black"
  }`;

const countClass = (active: boolean) =>
  `tabular-nums text-[12px] ${active ? "text-white/80" : "text-gray"}`;

/** Narrow the list by topic (chips) and by rating (dropdown). */
export default function AdminFeedbackFilters({
  category,
  onCategoryChange,
  rating,
  onRatingChange,
  counts,
  total,
}: AdminFeedbackFiltersProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div
        role="group"
        aria-label="Filter by topic"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={category === null}
          onClick={() => onCategoryChange(null)}
          className={chipClass(category === null)}
        >
          All
          {total != null && (
            <span className={countClass(category === null)}>{total}</span>
          )}
        </button>
        {CATEGORY_OPTIONS.map(({ value, label, Icon }) => {
          const active = category === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(active ? null : value)}
              className={chipClass(active)}
            >
              <Icon size={14} aria-hidden />
              {label}
              {counts && (
                <span className={countClass(active)}>{counts[value]}</span>
              )}
            </button>
          );
        })}
      </div>

      <label className="relative inline-flex w-full sm:w-[200px] shrink-0">
        <span className="sr-only">Filter by rating</span>
        <select
          value={rating ?? ""}
          onChange={(event) =>
            onRatingChange(event.target.value ? Number(event.target.value) : null)
          }
          className="h-[36px] w-full appearance-none rounded-full border border-light-gray bg-white pl-4 pr-9 text-[13px] font-semibold text-subtle-black cursor-pointer outline-none transition-colors duration-200 hover:border-violet-2 focus-visible:ring-2 focus-visible:ring-violet-2"
        >
          <option value="">Any rating</option>
          {[...RATING_OPTIONS].reverse().map(({ value, label }) => (
            <option key={value} value={value}>
              {value} – {label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray"
        />
      </label>
    </div>
  );
}
