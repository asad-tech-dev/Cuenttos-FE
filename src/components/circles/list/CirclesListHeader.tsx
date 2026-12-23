import { Plus, RefreshCw, UsersRound } from "lucide-react";
import CircleHero from "../CircleHero";
import { CirclesTab } from "../hooks/useCirclesTab";

interface CirclesListHeaderProps {
  /** How many circles are under each tab. */
  counts: Record<CirclesTab, number>;
  /** Everyone in the circles you made, each counted once. */
  peopleCount: number;
  /** The first load is still running: show placeholders for the numbers. */
  showSkeleton: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onCreate: () => void;
}

/** The violet banner of the Circles list: intro, actions and totals. */
export default function CirclesListHeader({
  counts,
  peopleCount,
  showSkeleton,
  refreshing,
  onRefresh,
  onCreate,
}: CirclesListHeaderProps) {
  const stats = [
    { label: "My circles", value: counts.mine },
    { label: "Joined", value: counts.joined },
    { label: peopleCount === 1 ? "Person" : "People", value: peopleCount },
  ];

  return (
    <CircleHero>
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
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh circles"
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-white/25 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={onCreate}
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
    </CircleHero>
  );
}
