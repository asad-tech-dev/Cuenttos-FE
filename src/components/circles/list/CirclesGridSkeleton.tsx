/** Four placeholder cards shown while the circles first load. */
export default function CirclesGridSkeleton() {
  return (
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
  );
}
