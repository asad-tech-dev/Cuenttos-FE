import { Rect } from "@/lib/walkthrough";
import { SPOTLIGHT_PADDING } from "./walkthroughConstants";

/** The element a step spotlights, found by its `data-tour` value. */
export const findTarget = (target: string) =>
  document.querySelector<HTMLElement>(`[data-tour="${target}"]`);

/** The current viewport size. */
export const viewport = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

/** An element's on-screen rect as a plain object. */
export const measure = (el: HTMLElement): Rect => {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
};

// A Radix dialog or sheet is open (they mark themselves data-state="open").
export const isDialogOpen = () =>
  Boolean(
    document.querySelector(
      '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]',
    ),
  );

/** Whether the user asked the OS for reduced motion. */
export const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Two rects (or nulls) describe the same box. */
export const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height);

/** The target's rect grown by the spotlight padding on every side. */
export const padRect = (r: Rect): Rect => ({
  top: r.top - SPOTLIGHT_PADDING,
  left: r.left - SPOTLIGHT_PADDING,
  width: r.width + SPOTLIGHT_PADDING * 2,
  height: r.height + SPOTLIGHT_PADDING * 2,
});
