"use client";

import { KeyboardEvent, RefObject } from "react";
import { Sparkles, X } from "lucide-react";
import { PopoverPosition, WalkthroughStep } from "@/lib/walkthrough";
import WalkthroughActions from "./WalkthroughActions";
import WalkthroughProgress from "./WalkthroughProgress";
import { MOVE_TRANSITION_CLASS, arrowStyle } from "./walkthroughStyles";

interface WalkthroughCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  /** Where the card goes; null until it has been measured. */
  position: PopoverPosition | null;
  /** Animate movement between steps once the card has been placed. */
  settled: boolean;
  step: WalkthroughStep;
  title: string;
  isFirst: boolean;
  isLast: boolean;
  /** Position among the steps actually shown. */
  shownIndex: number;
  total: number;
  /** Indexes (into all steps) of the steps actually shown. */
  shownIndexes: number[];
  index: number;
  /** Finish the tour (close button, Skip, Maybe later). */
  onEnd: () => void;
  onBack: () => void;
  onNext: () => void;
  onStartWriting: () => void;
}

/** The tour's dialog card: step label, title, body, progress and buttons. */
export default function WalkthroughCard({
  cardRef,
  onKeyDown,
  position,
  settled,
  step,
  title,
  isFirst,
  isLast,
  shownIndex,
  total,
  shownIndexes,
  index,
  onEnd,
  onBack,
  onNext,
  onStartWriting,
}: WalkthroughCardProps) {
  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-title"
      aria-describedby="walkthrough-body"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={`absolute w-[min(340px,calc(100vw-24px))] rounded-[16px] bg-white p-5 shadow-[0_18px_50px_-12px_rgba(37,16,58,0.45)] outline-none will-change-[top,left] motion-reduce:transition-none ${
        settled ? MOVE_TRANSITION_CLASS : ""
      }`}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        opacity: position ? 1 : 0,
      }}
    >
      {position?.arrow != null && position.placement !== "center" && (
        <span
          aria-hidden="true"
          className="absolute h-3 w-3 rotate-45 bg-white"
          style={arrowStyle(position)}
        />
      )}

      <div
        key={step.id}
        className="relative flex flex-col gap-3 animate-in fade-in duration-300 motion-reduce:animate-none"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-violet">
              <Sparkles size={14} className="text-violet" />
            </span>
            <span className="text-[12px] font-medium text-gray">
              {isFirst || isLast
                ? "Quick tour"
                : `Step ${shownIndex} of ${Math.max(1, total - 2)}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onEnd}
            aria-label="Skip tour"
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray transition-colors hover:bg-gray-6 hover:text-subtle-black cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2
            id="walkthrough-title"
            className="text-[18px] font-semibold leading-[24px] text-subtle-black break-words"
          >
            {title}
          </h2>
          <p
            id="walkthrough-body"
            className="text-[14px] leading-[22px] text-gray"
          >
            {step.body}
          </p>
        </div>

        {/* Progress gets its own row so the buttons always have the full
            width and never wrap their labels. */}
        <WalkthroughProgress shownIndexes={shownIndexes} index={index} />

        <WalkthroughActions
          isFirst={isFirst}
          isLast={isLast}
          onEnd={onEnd}
          onBack={onBack}
          onNext={onNext}
          onStartWriting={onStartWriting}
        />
      </div>

      <span className="sr-only" aria-live="polite">
        {`${title}. ${step.body}`}
      </span>
    </div>
  );
}
