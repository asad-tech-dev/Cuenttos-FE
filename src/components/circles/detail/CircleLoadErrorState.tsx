import Link from "next/link";
import CirclesIllustration from "../CirclesIllustration";
import { CircleLoadError } from "../hooks/useCircleDetail";

const COPY: Record<CircleLoadError, { title: string; body: string }> = {
  "not-found": {
    title: "Circle not found",
    body: "This circle may have been deleted.",
  },
  "no-access": {
    title: "You're not in this circle",
    body: "Only its members can see it. You may have been removed from it.",
  },
  failed: {
    title: "Couldn't load this circle",
    body: "Please check your connection and try again.",
  },
};

interface CircleLoadErrorStateProps {
  /** Why the circle couldn't be shown; null is treated as a failure. */
  loadError: CircleLoadError | null;
  /** Loads the circle again (offered only when loading failed). */
  onRetry: () => void;
}

/** Shown instead of a circle that is missing, off-limits or failed to load. */
export default function CircleLoadErrorState({
  loadError,
  onRetry,
}: CircleLoadErrorStateProps) {
  const { title, body } = COPY[loadError ?? "failed"];
  return (
    <div className="flex w-full max-w-[984px] flex-col items-center justify-center rounded-[24px] border border-dashed border-light-gray bg-gray-5 px-6 py-14 text-center sm:py-20">
      <CirclesIllustration />
      <h1 className="mt-5 text-[20px] sm:text-[22px] font-semibold text-dark-violet">
        {title}
      </h1>
      <p className="mt-2 max-w-[420px] text-[14px] sm:text-[15px] leading-[22px] text-gray">
        {body}
      </p>
      <div className="mt-6 flex flex-col-reverse items-center gap-3 sm:flex-row">
        <Link
          href="/circles"
          className="inline-flex h-[44px] items-center justify-center rounded-[100px] border border-light-gray bg-white px-6 text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6"
        >
          Back to circles
        </Link>
        {loadError === "failed" && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-[44px] items-center justify-center rounded-[100px] bg-violet px-6 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 cursor-pointer"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
