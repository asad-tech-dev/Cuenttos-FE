"use client";

import { ArrowLeft, ArrowRight, PenLine } from "lucide-react";
import {
  BUTTON_ICON_CLASS,
  primaryButtonClass,
  secondaryButtonClass,
} from "./walkthroughStyles";

interface WalkthroughActionsProps {
  isFirst: boolean;
  isLast: boolean;
  /** Finish the tour (Skip / Maybe later). */
  onEnd: () => void;
  onBack: () => void;
  onNext: () => void;
  /** Finish the tour and go write (last step's primary button). */
  onStartWriting: () => void;
}

/** The card's secondary (Skip/Back/Maybe later) and primary buttons. */
export default function WalkthroughActions({
  isFirst,
  isLast,
  onEnd,
  onBack,
  onNext,
  onStartWriting,
}: WalkthroughActionsProps) {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={isFirst || isLast ? onEnd : onBack}
        className={secondaryButtonClass}
      >
        {!isFirst && !isLast && (
          <ArrowLeft size={15} className={BUTTON_ICON_CLASS} />
        )}
        {isFirst ? "Skip" : isLast ? "Maybe later" : "Back"}
      </button>
      <button
        type="button"
        onClick={isLast ? onStartWriting : onNext}
        className={primaryButtonClass}
      >
        {isLast ? (
          <>
            <PenLine size={15} className={BUTTON_ICON_CLASS} />
            Start writing
          </>
        ) : (
          <>
            {isFirst ? "Show me around" : "Next"}
            <ArrowRight
              size={15}
              className={`${BUTTON_ICON_CLASS} transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none`}
            />
          </>
        )}
      </button>
    </div>
  );
}
