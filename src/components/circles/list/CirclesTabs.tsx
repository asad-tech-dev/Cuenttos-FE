import { motion } from "motion/react";
import { CirclesTab } from "../hooks/useCirclesTab";

const TABS: { id: CirclesTab; label: string }[] = [
  { id: "mine", label: "My circles" },
  { id: "joined", label: "Joined" },
];

interface CirclesTabsProps {
  tab: CirclesTab;
  /** How many circles are under each tab. */
  counts: Record<CirclesTab, number>;
  /** The first load is still running: hide the counts. */
  showSkeleton: boolean;
  onSelect: (tab: CirclesTab) => void;
}

/** The "My circles" / "Joined" switch above the Circles list. */
export default function CirclesTabs({
  tab,
  counts,
  showSkeleton,
  onSelect,
}: CirclesTabsProps) {
  return (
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
            onClick={() => onSelect(id)}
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
  );
}
