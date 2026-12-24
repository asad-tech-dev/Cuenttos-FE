"use client";

interface ListSkeletonProps {
  /** Layout classes for the wrapping column (e.g. its gap). */
  className: string;
  /** One Tailwind height class per placeholder block, top to bottom. */
  heights: string[];
}

/** Pulsing placeholder blocks shown on an admin list's first paint. */
export default function ListSkeleton({ className, heights }: ListSkeletonProps) {
  return (
    <div className={className}>
      {heights.map((height, index) => (
        <div
          key={index}
          className={`${height} w-full animate-pulse rounded-[16px] bg-gray-6`}
        />
      ))}
    </div>
  );
}
