"use client";

import { Rect } from "@/lib/walkthrough";
import { MOVE_TRANSITION_CLASS } from "./walkthroughStyles";

interface WalkthroughSpotlightProps {
  /** The cut-out to keep undimmed (a point in the middle on centred steps). */
  hole: Rect;
  /** Whether the hole surrounds a real target (draws the violet ring). */
  highlighted: boolean;
  /** Animate movement between steps once the card has been placed. */
  settled: boolean;
}

/** The dimmed backdrop with a ringed hole over the current step's target. */
export default function WalkthroughSpotlight({
  hole,
  highlighted,
  settled,
}: WalkthroughSpotlightProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-[28px] ring-2 will-change-[top,left,width,height] motion-reduce:transition-none ${
        settled ? MOVE_TRANSITION_CLASS : ""
      } ${highlighted ? "ring-violet" : "ring-transparent"}`}
      style={{
        top: hole.top,
        left: hole.left,
        width: hole.width,
        height: hole.height,
        boxShadow: "0 0 0 9999px rgba(27, 13, 41, 0.6)",
      }}
    />
  );
}
