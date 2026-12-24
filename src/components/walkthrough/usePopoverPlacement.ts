"use client";

import { Dispatch, RefObject, SetStateAction, useLayoutEffect } from "react";
import {
  PopoverPosition,
  Rect,
  computePopoverPosition,
} from "@/lib/walkthrough";
import { padRect, viewport } from "./walkthroughDom";

interface PopoverPlacementOptions {
  active: boolean;
  rect: Rect | null;
  index: number;
  /** The current step's `data-tour` target, if it has one. */
  target: string | undefined;
  popoverRef: RefObject<HTMLDivElement | null>;
  setPosition: Dispatch<SetStateAction<PopoverPosition | null>>;
}

/** Positions the tour card next to the spotlight (or centred) as sizes change. */
export function usePopoverPlacement({
  active,
  rect,
  index,
  target,
  popoverRef,
  setPosition,
}: PopoverPlacementOptions) {
  // Place the card once its size is known, and again whenever it changes.
  useLayoutEffect(() => {
    if (!active) return;
    const card = popoverRef.current;
    if (!card) return;
    const place = () => {
      const spot = rect && target ? padRect(rect) : null;
      setPosition(
        computePopoverPosition(
          spot,
          { width: card.offsetWidth, height: card.offsetHeight },
          viewport(),
        ),
      );
    };
    place();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    observer?.observe(card);
    window.addEventListener("resize", place);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [active, rect, index, target]);
}
