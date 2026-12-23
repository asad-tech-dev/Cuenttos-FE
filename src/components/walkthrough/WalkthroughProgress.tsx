"use client";

interface WalkthroughProgressProps {
  /** Indexes (into all steps) of the steps actually shown. */
  shownIndexes: number[];
  /** Index of the current step. */
  index: number;
}

/** One dot per shown step: done, current (wide) and upcoming. */
export default function WalkthroughProgress({
  shownIndexes,
  index,
}: WalkthroughProgressProps) {
  return (
    <div className="mt-1 flex items-center gap-1.5" aria-hidden="true">
      {shownIndexes.map((i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
            i === index
              ? "w-5 bg-violet"
              : i < index
                ? "w-1.5 bg-violet-2"
                : "w-1.5 bg-light-violet"
          }`}
        />
      ))}
    </div>
  );
}
