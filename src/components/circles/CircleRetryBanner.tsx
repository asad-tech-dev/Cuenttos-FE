import { ReactNode } from "react";

const BANNER_CLASS =
  "flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[16px] border border-red/40 bg-red/5 px-5 py-4";

interface CircleRetryBannerProps {
  /** What failed to load. */
  message: ReactNode;
  onRetry: () => void;
  /** Extra classes placed before the banner's own, e.g. a margin. */
  className?: string;
}

/** A red "something failed to load" banner with a Try again button. */
export default function CircleRetryBanner({
  message,
  onRetry,
  className,
}: CircleRetryBannerProps) {
  return (
    <div className={className ? `${className} ${BANNER_CLASS}` : BANNER_CLASS}>
      <p className="text-[14px] text-dark-red">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="shrink-0 inline-flex items-center justify-center h-[40px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
