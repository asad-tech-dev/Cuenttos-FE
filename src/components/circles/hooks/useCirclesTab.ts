import { useEffect, useState } from "react";

/** The two tabs of the Circles list. */
export type CirclesTab = "mine" | "joined";

// ?tab=joined opens the Joined tab (e.g. from a "you were added" link).
const tabFromUrl = (): CirclesTab =>
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("tab") === "joined"
    ? "joined"
    : "mine";

/**
 * Which Circles tab is open. Starts from `?tab=` in the URL and keeps the URL
 * in step (without a navigation) when the user switches tabs.
 */
export function useCirclesTab() {
  const [tab, setTab] = useState<CirclesTab>("mine");

  useEffect(() => {
    setTab(tabFromUrl());
  }, []);

  const selectTab = (next: CirclesTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "joined") url.searchParams.set("tab", "joined");
    else url.searchParams.delete("tab");
    window.history.replaceState(window.history.state, "", url.toString());
  };

  return { tab, selectTab };
}
