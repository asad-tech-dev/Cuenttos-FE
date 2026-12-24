import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FeedbackSuccessProps {
  onSendMore: () => void;
}

/** Shown in place of the form once feedback has been sent. */
export default function FeedbackSuccess({ onSendMore }: FeedbackSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so keyboard and screen reader users hear
  // that it worked (the form they were in is gone).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-center text-center px-2 py-8 sm:py-12">
      <span className="relative flex h-[84px] w-[84px] items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-violet-2/50 motion-safe:animate-[publish-ring_1.6s_ease-out_0.35s_both]"
        />
        <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-violet to-violet-3 shadow-[0_10px_28px_rgba(93,77,190,0.4)] motion-safe:animate-[publish-pop_550ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="h-8 w-8 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              pathLength={1}
              className="[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[publish-check_450ms_ease-out_300ms_forwards]"
            />
          </svg>
        </span>
      </span>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-6 text-[22px] sm:text-[24px] leading-[30px] font-semibold text-subtle-black outline-none"
      >
        Thank you for your feedback!
      </h2>
      <p className="mt-2 max-w-[380px] text-[14px] sm:text-[15px] leading-[22px] text-gray">
        Every message is read by the Cuentto team and helps shape what we build
        next.
      </p>

      <div className="mt-7 flex w-full flex-col-reverse sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <button
          type="button"
          onClick={onSendMore}
          className="inline-flex items-center justify-center h-[44px] px-6 rounded-[100px] border border-light-gray text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2"
        >
          Send more feedback
        </button>
        <Link
          href="/think"
          className="inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2 focus-visible:ring-offset-2"
        >
          Back to Cuentto
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
