import { SkeletonCuenttoFeed } from "@/components/skeletons/CuenttoFeedSkeleton";

/** Placeholders for the header, the Members card and the feed. */
export default function CircleDetailSkeleton() {
  return (
    <>
      <div
        aria-label="Loading circle"
        className="h-[260px] sm:h-[240px] w-full max-w-[984px] rounded-[24px] bg-gray-6 animate-pulse"
      />
      <div className="h-[150px] w-full max-w-[984px] rounded-[20px] bg-gray-6 animate-pulse" />
      <SkeletonCuenttoFeed />
    </>
  );
}
