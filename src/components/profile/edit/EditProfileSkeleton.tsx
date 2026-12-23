/** Placeholder for the Edit Profile page while the profile loads. */
export default function EditProfileSkeleton() {
  return (
    <div className="flex flex-col gap-5 sm:gap-6 w-full max-w-[840px] mx-auto min-w-0 px-3.5 sm:px-6 py-4 sm:py-6 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="flex items-center justify-between pb-3 border-b border-light-gray/60 w-full">
        <div className="w-20 h-6 bg-light-gray/60 rounded-md" />
        <div className="w-32 h-6 bg-light-gray/80 rounded-md" />
        <div className="w-8 h-6" />
      </div>

      {/* Identity Card Skeleton */}
      <div className="rounded-[20px] sm:rounded-[24px] border border-light-gray/60 bg-white p-5 sm:p-7 flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-[100px] h-[100px] rounded-full bg-light-gray/70 shrink-0" />
        <div className="flex flex-col gap-2.5 flex-1 w-full pt-1">
          <div className="w-40 h-6 bg-light-gray/80 rounded-md" />
          <div className="w-24 h-4 bg-light-gray/60 rounded-md" />
          <div className="w-28 h-8 bg-light-gray/60 rounded-full mt-2" />
        </div>
      </div>

      {/* Bio Card Skeleton */}
      <div className="rounded-[20px] sm:rounded-[24px] border border-light-gray/60 bg-white p-5 sm:p-7 flex flex-col gap-3">
        <div className="w-24 h-5 bg-light-gray/80 rounded-md" />
        <div className="w-full h-24 bg-light-gray/40 rounded-xl" />
      </div>

      {/* Personal Settings Card Skeleton */}
      <div className="rounded-[20px] sm:rounded-[24px] border border-light-gray/60 bg-white p-5 sm:p-7 flex flex-col gap-5">
        <div className="w-36 h-5 bg-light-gray/80 rounded-md" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="w-20 h-4 bg-light-gray/60 rounded-md" />
              <div className="w-full h-11 bg-light-gray/40 rounded-xl" />
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons Skeleton */}
      <div className="flex justify-end gap-3 pt-2">
        <div className="w-24 h-11 bg-light-gray/50 rounded-full" />
        <div className="w-44 h-11 bg-light-gray/70 rounded-full" />
      </div>
    </div>
  );
}
