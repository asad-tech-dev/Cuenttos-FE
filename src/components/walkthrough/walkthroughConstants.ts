import { WALKTHROUGH_STEPS } from "@/lib/walkthrough";

/** The tour's steps, in order. */
export const STEPS = WALKTHROUGH_STEPS;
/** Index of the final ("You're all set") step. */
export const LAST = STEPS.length - 1;
// Below Tailwind's `lg`, the sidebar is a drawer behind the hamburger.
export const DRAWER_BREAKPOINT = 1024;
// Give the landing page a moment to settle before the tour appears.
export const AUTO_START_DELAY_MS = 900;
export const DIALOG_RETRY_MS = 1000;
export const DIALOG_RETRY_LIMIT = 60;
// How long a step waits for its target to come on screen (e.g. the drawer
// sliding in) before it's skipped.
export const TARGET_WAIT_MS = 700;
export const SPOTLIGHT_PADDING = 6;
