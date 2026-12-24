"use client";

import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useLayoutEffect,
} from "react";
import { Rect, isRectVisible, nextAvailableStep } from "@/lib/walkthrough";
import {
  DRAWER_BREAKPOINT,
  LAST,
  STEPS,
  TARGET_WAIT_MS,
} from "./walkthroughConstants";
import {
  findTarget,
  measure,
  prefersReducedMotion,
  sameRect,
  viewport,
} from "./walkthroughDom";

interface SpotlightTrackingOptions {
  active: boolean;
  index: number;
  /** The current step's `data-tour` target, if it has one. */
  target: string | undefined;
  setRect: Dispatch<SetStateAction<Rect | null>>;
  setIndex: Dispatch<SetStateAction<number>>;
  directionRef: RefObject<1 | -1>;
  openedNavRef: RefObject<boolean>;
  openNav: () => void;
  closeNav: () => void;
}

/**
 * Keeps the spotlight rect on the current step's target: measures it before
 * paint, opens the mobile drawer when the target lives there, skips steps whose
 * target never shows up, and follows resizes, scrolling and layout shifts.
 */
export function useSpotlightTracking({
  active,
  index,
  target: stepTarget,
  setRect,
  setIndex,
  directionRef,
  openedNavRef,
  openNav,
  closeNav,
}: SpotlightTrackingOptions) {
  // Measure the new step's target before the browser paints, so the spotlight
  // and card head straight for it instead of first moving relative to the
  // previous step and then jumping a frame later.
  useLayoutEffect(() => {
    if (!active) return;
    if (!stepTarget) {
      setRect(null);
      return;
    }
    const node = findTarget(stepTarget);
    const r = node ? measure(node) : null;
    if (r && isRectVisible(r, viewport())) {
      setRect((prev) => (sameRect(prev, r) ? prev : r));
    }
  }, [active, index, stepTarget]);

  // Find the step's target, opening the mobile drawer if it lives there, and
  // skip the step if it never shows up.
  useEffect(() => {
    if (!active) return;
    const target = stepTarget;
    const isMobile = window.innerWidth < DRAWER_BREAKPOINT;

    if (!target) {
      if (openedNavRef.current) {
        closeNav();
        openedNavRef.current = false;
      }
      return;
    }

    if (isMobile && target.startsWith("nav-")) {
      openNav();
      openedNavRef.current = true;
    }
    const el = findTarget(target);
    el?.scrollIntoView?.({
      block: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });

    // Track every frame for a short while: the drawer slides in with a
    // transform, which no resize/scroll event reports.
    const startedAt = performance.now();
    let frame = 0;
    let seen = false;
    const tick = () => {
      const node = findTarget(target);
      const r = node ? measure(node) : null;
      if (r && isRectVisible(r, viewport())) {
        seen = true;
        setRect((prev) => (sameRect(prev, r) ? prev : r));
      }
      if (performance.now() - startedAt < TARGET_WAIT_MS) {
        frame = requestAnimationFrame(tick);
      } else if (!seen) {
        const dir = directionRef.current;
        const next = nextAvailableStep(
          STEPS,
          index,
          dir,
          (t) => findTarget(t) !== null,
        );
        setIndex(next ?? (dir === 1 ? LAST : 0));
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, index, stepTarget, openNav, closeNav]);

  // Keep the spotlight on its target through resizes, scrolling and layout
  // shifts, measured at most once per frame.
  useEffect(() => {
    if (!active || !stepTarget) return;
    const target = stepTarget;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const node = findTarget(target);
        const r = node ? measure(node) : null;
        const next = r && isRectVisible(r, viewport()) ? r : null;
        setRect((prev) => (sameRect(prev, next) ? prev : next));
      });
    };
    const node = findTarget(target);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    if (node) observer?.observe(node);
    if (observer && document.body) observer.observe(document.body);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [active, stepTarget]);
}
