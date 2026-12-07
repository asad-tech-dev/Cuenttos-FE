"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Plus, RefreshCw, UsersRound } from "lucide-react";
import checkAuth from "@/HOC/checkAuth";
import CircleCard, {
  CircleAction,
  NewCircleTile,
} from "@/app/components/circles/CircleCard";
import CircleSheets, {
  CircleSheetState,
} from "@/app/components/circles/CircleSheets";
import { fetchGroupDetail, fetchMyCircles } from "@/lib/api/group";
import { getCurrentUserId } from "@/lib/api/auth";
import { splitCircles } from "@/lib/circles";
import { Group, GroupDetail } from "@/types/group";

type Tab = "mine" | "joined";

const TABS: { id: Tab; label: string }[] = [
  { id: "mine", label: "My circles" },
  { id: "joined", label: "Joined" },
];

// ?tab=joined opens the Joined tab (e.g. from a "you were added" link).
const tabFromUrl = (): Tab =>
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("tab") === "joined"
    ? "joined"
    : "mine";

function CirclesPage() {
  const [userId, setUserId] = useState<number | null>(null);
  const [circles, setCircles] = useState<Group[]>([]);
  const [details, setDetails] = useState<Record<number, GroupDetail>>({});
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>("mine");
  const [sheet, setSheet] = useState<CircleSheetState>(null);

  useEffect(() => {
    setUserId(getCurrentUserId());
    setTab(tabFromUrl());
  }, []);

  const selectTab = (next: Tab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "joined") url.searchParams.set("tab", "joined");
    else url.searchParams.delete("tab");
    window.history.replaceState(window.history.state, "", url.toString());
  };

  const load = useCallback(async () => {
    try {
      setError(null);
      const list = await fetchMyCircles();
      setCircles(list);
      setDetailsLoading(true);
      // Creator and members for each card. One failing only leaves that card
      // without them.
      const results = await Promise.allSettled(
        list.map((c) => fetchGroupDetail(c.id)),
      );
      const next: Record<number, GroupDetail> = {};
      results.forEach((result, i) => {
        if (result.status === "fulfilled") next[list[i].id] = result.value;
      });
      setDetails(next);
      setDetailsLoading(false);
    } catch {
      setError("Could not load your circles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const { mine, joined } = useMemo(
    () => splitCircles(circles, userId),
    [circles, userId],
  );
  const counts: Record<Tab, number> = { mine: mine.length, joined: joined.length };
  const visible = tab === "mine" ? mine : joined;

  const handleAction = (action: CircleAction, circle: Group) => {
    if (action === "members") setSheet({ kind: "members", circle });
    else if (action === "edit") setSheet({ kind: "edit", circle });
    else setSheet({ kind: "delete", circle });
  };

  const showSkeleton = loading && circles.length === 0;

  // Everyone in the circles you made, each counted once.
  const peopleCount = useMemo(() => {
    const ids = new Set<number>();
    for (const circle of mine) {
      for (const m of details[circle.id]?.members ?? []) {
        if (m.user.id !== userId) ids.add(m.user.id);
      }
    }
    return ids.size;
  }, [mine, details, userId]);

  const stats = [
    { label: "My circles", value: counts.mine },
    { label: "Joined", value: counts.joined },
    { label: peopleCount === 1 ? "Person" : "People", value: peopleCount },
  ];

  return (
    <div className="flex flex-col gap-6 sm:gap-8 px-4 sm:px-6 md:px-[60px] lg:px-[90px] py-2 pb-10 overflow-x-hidden">
      {/* Header */}
      <section className="relative w-full max-w-[984px] overflow-hidden rounded-[24px] bg-violet px-5 py-7 sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-12 h-[200px] w-[200px] rounded-full border-[28px] border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 right-16 h-[220px] w-[220px] rounded-full bg-white/5"
        />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold text-white">
                <UsersRound size={13} />
                Your people
              </span>
              <h1 className="text-[28px] sm:text-[34px] font-semibold leading-[1.15] text-white">
                Circles
              </h1>
              <p className="max-w-[520px] text-[14px] sm:text-[15px] leading-[22px] text-white/80">
                Your circles are the people you share Cuenttos with. Circles
                others have added you to are under Joined.
              </p>
            </div>
            <div className="flex w-full shrink-0 items-center gap-2.5 sm:w-auto">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label="Refresh circles"
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-white/25 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => setSheet({ kind: "create" })}
                className="inline-flex h-[42px] flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-violet shadow-[0_8px_20px_rgba(20,10,40,0.18)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap sm:flex-none"
              >
                <Plus size={16} strokeWidth={2.5} />
                Create circle
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 sm:max-w-[480px] sm:gap-3">
            {stats.map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col-reverse gap-1 rounded-[16px] bg-white/10 px-3 py-3 sm:px-4 ring-1 ring-white/15"
              >
                <dt className="truncate text-[11px] sm:text-[12px] font-medium text-white/75">
                  {label}
                </dt>
                <dd className="text-[22px] sm:text-[26px] font-semibold leading-none text-white tabular-nums">
                  {showSkeleton ? (
                    <span className="inline-block h-[22px] w-8 rounded bg-white/20 animate-pulse align-middle" />
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Circles"
        className="grid w-full grid-cols-2 gap-1 rounded-full bg-gray-6 p-1 sm:inline-grid sm:w-fit"
      >
        {TABS.map(({ id, label }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`circles-tab-${id}`}
              aria-selected={active}
              aria-controls="circles-panel"
              onClick={() => selectTab(id)}
              className={`relative flex h-[42px] items-center justify-center gap-2 rounded-full px-4 sm:px-6 text-[14px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30 ${
                active ? "text-subtle-black" : "text-gray hover:text-subtle-black"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="circlesTabPill"
                  className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(15,15,15,0.08)]"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                />
              )}
              <span className="relative">{label}</span>
              {!showSkeleton && (
                <span
                  className={`relative min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold tabular-nums transition-colors ${
                    active ? "bg-violet text-white" : "bg-light-gray/70 text-gray"
                  }`}
                >
                  {counts[id]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        id="circles-panel"
        role="tabpanel"
        aria-labelledby={`circles-tab-${tab}`}
        className="w-full max-w-[984px]"
      >
        {error && (
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[16px] border border-red/40 bg-red/5 px-5 py-4">
            <p className="text-[14px] text-dark-red">{error}</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="shrink-0 inline-flex items-center justify-center h-[40px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {showSkeleton ? (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex min-h-[176px] flex-col gap-4 rounded-[20px] border border-light-gray bg-white p-5 sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="h-[52px] w-[52px] rounded-[16px] bg-gray-6 animate-pulse" />
                  <div className="h-4 w-32 rounded bg-gray-6 animate-pulse" />
                </div>
                <div className="h-3 w-full rounded bg-gray-6 animate-pulse" />
                <div className="mt-auto h-[28px] w-[130px] rounded-full bg-gray-6 animate-pulse" />
              </div>
            ))}
          </div>
        ) : !error && visible.length === 0 ? (
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-light-gray bg-gray-5 px-6 py-14 text-center sm:py-20">
            <div className="relative flex h-[96px] w-[120px] items-center justify-center">
              <span className="absolute left-0 top-3 h-[64px] w-[64px] rounded-full bg-light-violet" />
              <span className="absolute right-0 top-3 h-[64px] w-[64px] rounded-full bg-[#FFE4D6]" />
              <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-gray-5 bg-white text-violet shadow-[0_8px_24px_rgba(93,77,190,0.15)]">
                <UsersRound size={30} />
              </span>
            </div>
            <h2 className="mt-5 text-[20px] sm:text-[22px] font-semibold text-dark-violet">
              {tab === "joined" ? "No joined circles yet" : "No circles yet"}
            </h2>
            <p className="mt-2 max-w-[420px] text-[14px] sm:text-[15px] leading-[22px] text-gray">
              {tab === "joined"
                ? "When someone adds you to one of their circles, it will show up here with everything they share with it."
                : "Create a circle for the people closest to you and share Cuenttos with just them."}
            </p>
            {tab === "mine" && (
              <button
                type="button"
                onClick={() => setSheet({ kind: "create" })}
                className="mt-6 inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-[100px] bg-violet text-white text-[14px] font-semibold transition-colors duration-200 hover:bg-violet-3 cursor-pointer whitespace-nowrap"
              >
                <Plus size={16} strokeWidth={2.5} />
                Create circle
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {visible.map((circle) => (
              <CircleCard
                key={circle.id}
                circle={circle}
                detail={
                  details[circle.id] ?? (detailsLoading ? undefined : null)
                }
                isOwner={tab === "mine"}
                onAction={handleAction}
              />
            ))}
            {tab === "mine" && !error && (
              <NewCircleTile onClick={() => setSheet({ kind: "create" })} />
            )}
          </div>
        )}
      </div>

      <CircleSheets
        state={sheet}
        setState={setSheet}
        onChanged={() => void load()}
        onDeleted={() => void load()}
      />
    </div>
  );
}

export default checkAuth(CirclesPage);
