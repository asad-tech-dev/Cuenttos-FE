"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PopoverPosition,
  Rect,
  WALKTHROUGH_START_EVENT,
  canAutoStartOn,
  isWalkthroughDue,
  markWalkthroughDone,
  readTokenUser,
} from "@/lib/walkthrough";
import {
  AUTO_START_DELAY_MS,
  DIALOG_RETRY_LIMIT,
  DIALOG_RETRY_MS,
  STEPS,
} from "./walkthroughConstants";
import { findTarget, isDialogOpen } from "./walkthroughDom";

/**
 * The tour's state and when it starts and stops: auto-start once after
 * sign-up, on-demand start from the sidebar, and closing when the route
 * changes mid-tour.
 */
export function useWalkthroughLifecycle(
  pathname: string,
  closeNav: () => void,
) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [stepCount, setStepCount] = useState(STEPS.length);
  // Movement is only animated once the card has been placed, so it appears
  // in place instead of gliding in from the corner of the screen.
  const [settled, setSettled] = useState(false);

  const directionRef = useRef<1 | -1>(1);
  const userIdRef = useRef<number | null>(null);
  const startPathRef = useRef<string | null>(null);
  const openedNavRef = useRef(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const start = useCallback(() => {
    const user = readTokenUser(localStorage.getItem("authToken"));
    userIdRef.current = user?.userId ?? null;
    setName(user?.name ?? null);
    // Steps whose target isn't rendered at all are left out of the count.
    setStepCount(
      STEPS.filter((s) => !s.target || findTarget(s.target)).length,
    );
    startPathRef.current = pathnameRef.current;
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    directionRef.current = 1;
    setRect(null);
    setPosition(null);
    setSettled(false);
    setIndex(0);
    setActive(true);
  }, []);

  useEffect(() => {
    if (!active || !position || settled) return;
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, [active, position, settled]);

  // Closes the tour; `done` records it as finished/skipped for this account.
  const end = useCallback(
    (done: boolean) => {
      if (done) markWalkthroughDone(userIdRef.current);
      if (openedNavRef.current) {
        closeNav();
        openedNavRef.current = false;
      }
      setActive(false);
      setRect(null);
      setPosition(null);
      const back = returnFocusRef.current;
      returnFocusRef.current = null;
      if (back?.isConnected) back.focus({ preventScroll: true });
    },
    [closeNav],
  );

  // Auto-start once after sign-up, on a main page, when no dialog is open.
  useEffect(() => {
    if (active || !canAutoStartOn(pathname)) return;
    const user = readTokenUser(localStorage.getItem("authToken"));
    if (!isWalkthroughDue(user)) return;

    let tries = 0;
    let timer = window.setTimeout(function attempt() {
      if (!isDialogOpen()) {
        start();
        return;
      }
      if (++tries < DIALOG_RETRY_LIMIT) {
        timer = window.setTimeout(attempt, DIALOG_RETRY_MS);
      }
    }, AUTO_START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, active, start]);

  // "Take the tour" from the sidebar.
  useEffect(() => {
    const onStart = () => start();
    window.addEventListener(WALKTHROUGH_START_EVENT, onStart);
    return () => window.removeEventListener(WALKTHROUGH_START_EVENT, onStart);
  }, [start]);

  // Navigating away mid-tour (back button, a redirect) closes it. An unfinished
  // automatic tour stays pending and starts again on the next main page.
  useEffect(() => {
    if (active && startPathRef.current && pathname !== startPathRef.current) {
      end(false);
    }
  }, [pathname, active, end]);

  return {
    active,
    index,
    setIndex,
    rect,
    setRect,
    position,
    setPosition,
    name,
    stepCount,
    settled,
    directionRef,
    openedNavRef,
    end,
  };
}
