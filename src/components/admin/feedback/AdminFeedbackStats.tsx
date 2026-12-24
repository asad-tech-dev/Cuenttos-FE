import { MessageSquareText, Star } from "lucide-react";
import { AdminFeedbackPage } from "@/lib/api/adminFeedback";
import { RATING_OPTIONS } from "@/components/feedback/feedbackOptions";

interface AdminFeedbackStatsProps {
  summary: AdminFeedbackPage["summary"];
}

/** Totals across all feedback: how much there is and how people rate the app. */
export default function AdminFeedbackStats({ summary }: AdminFeedbackStatsProps) {
  const { total, ratedCount, averageRating } = summary;
  const face =
    averageRating != null
      ? RATING_OPTIONS[Math.min(4, Math.max(0, Math.round(averageRating) - 1))]
      : null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex items-center gap-4 rounded-[16px] border border-light-gray bg-white p-4 sm:p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-violet text-violet">
          <MessageSquareText size={20} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-gray">
            Total feedback
          </p>
          <p className="text-[24px] font-semibold leading-[30px] text-subtle-black tabular-nums">
            {total}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 rounded-[16px] border border-light-gray bg-white p-4 sm:p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-violet text-violet">
          {face ? (
            <face.Icon size={20} aria-hidden />
          ) : (
            <Star size={20} aria-hidden />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-gray">
            Average rating
          </p>
          <p className="text-[24px] font-semibold leading-[30px] text-subtle-black tabular-nums">
            {averageRating != null ? (
              <>
                {averageRating.toFixed(1)}
                <span className="text-[14px] font-medium text-gray"> / 5</span>
              </>
            ) : (
              <span className="text-[16px] font-medium text-gray">
                No ratings yet
              </span>
            )}
          </p>
          {ratedCount > 0 && (
            <p className="text-[12px] text-gray">
              From {ratedCount} {ratedCount === 1 ? "rating" : "ratings"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
