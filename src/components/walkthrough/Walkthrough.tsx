"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { useMobileNav } from "@/contexts/MobileNavContext";
import { Rect, nextAvailableStep } from "@/lib/walkthrough";
import WalkthroughBoundary from "./WalkthroughBoundary";
import WalkthroughCard from "./WalkthroughCard";
import WalkthroughSpotlight from "./WalkthroughSpotlight";
import { usePopoverPlacement } from "./usePopoverPlacement";
import { useSpotlightTracking } from "./useSpotlightTracking";
import { useWalkthroughLifecycle } from "./useWalkthroughLifecycle";
import { LAST, STEPS } from "./walkthroughConstants";
import { findTarget, padRect } from "./walkthroughDom";

// Interactive first-run tour: dims the page, spotlights one nav item at a time
// and explains it in a small card. Starts on its own once after sign-up (see
// lib/walkthrough.ts for when), or on demand from the sidebar's "Take the
// tour". Mounted by AppShell for signed-in users only, so signing out ends it.

function WalkthroughTour() {
  const pathname = usePathname();
  const router = useRouter();
  const { open: openNav, close: closeNav } = useMobileNav();

  const {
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
  } = useWalkthroughLifecycle(pathname, closeNav);
  const popoverRef = useRef<HTMLDivElement>(null);

  const step = STEPS[index];

  useSpotlightTracking({
    active,
    index,
    target: step.target,
    setRect,
    setIndex,
    directionRef,
    openedNavRef,
    openNav,
    closeNav,
  });

  usePopoverPlacement({
    active,
    rect,
    index,
    target: step.target,
    popoverRef,
    setPosition,
  });

  // Focus the card on every step so keyboard and screen-reader users follow.
  useEffect(() => {
    if (active) popoverRef.current?.focus({ preventScroll: true });
  }, [active, index]);

  const go = useCallback(
    (dir: 1 | -1) => {
      directionRef.current = dir;
      const next = nextAvailableStep(
        STEPS,
        index,
        dir,
        (t) => findTarget(t) !== null,
      );
      if (next === null) {
        if (dir === 1) end(true);
        return;
      }
      setIndex(next);
    },
    [index, end],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      end(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (index > 0) go(-1);
    } else if (e.key === "Enter" && e.target === e.currentTarget) {
      e.preventDefault();
      go(1);
    } else if (e.key === "Tab") {
      // Keep focus inside the card while the page behind it is inert.
      const focusable = e.currentTarget.querySelectorAll<HTMLElement>(
        "button:not([disabled])",
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last ||
          document.activeElement === e.currentTarget)
      ) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!active || typeof document === "undefined") return null;

  const spot = rect && step.target ? padRect(rect) : null;
  // One spotlight element for the whole tour: centred steps shrink it to a
  // point in the middle of the screen (its shadow still dims everything), so
  // moving between centred and highlighted steps morphs instead of flashing.
  const hole: Rect = spot ?? {
    top: window.innerHeight / 2,
    left: window.innerWidth / 2,
    width: 0,
    height: 0,
  };
  const isFirst = index === 0;
  const isLast = index === LAST;
  // Position among the steps actually shown, for "2 of 7" and the dots.
  const shownSteps = STEPS.map((s, i) => ({ s, i })).filter(
    ({ s }) => !s.target || findTarget(s.target),
  );
  const shownIndex = Math.max(
    0,
    shownSteps.findIndex(({ i }) => i === index),
  );
  const total = Math.max(stepCount, shownSteps.length);
  const title =
    isFirst && name ? `Welcome to Cuentto, ${name}` : step.title;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] animate-in fade-in duration-300 motion-reduce:animate-none"
      data-walkthrough=""
    >
      {/* Blocks clicks on the page behind the tour. */}
      <div className="absolute inset-0" aria-hidden="true" />
      <WalkthroughSpotlight
        hole={hole}
        highlighted={spot !== null}
        settled={settled}
      />

      <WalkthroughCard
        cardRef={popoverRef}
        onKeyDown={onKeyDown}
        position={position}
        settled={settled}
        step={step}
        title={title}
        isFirst={isFirst}
        isLast={isLast}
        shownIndex={shownIndex}
        total={total}
        shownIndexes={shownSteps.map(({ i }) => i)}
        index={index}
        onEnd={() => end(true)}
        onBack={() => go(-1)}
        onNext={() => go(1)}
        onStartWriting={() => {
          end(true);
          router.push("/write");
        }}
      />
    </div>,
    document.body,
  );
}

export default function Walkthrough() {
  return (
    <WalkthroughBoundary>
      <WalkthroughTour />
    </WalkthroughBoundary>
  );
}
