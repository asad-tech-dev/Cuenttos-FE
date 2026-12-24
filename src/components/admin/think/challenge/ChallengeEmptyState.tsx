"use client";

import { Zap } from "lucide-react";

/** Shown in place of the challenge list before any challenge exists. */
export default function ChallengeEmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[16px] border border-dashed border-light-gray bg-gray-5 px-6 py-12 text-center">
      <div className="flex h-[44px] w-[44px] items-center justify-center rounded-[12px] bg-gray-6">
        <Zap size={20} className="text-gray-7" />
      </div>
      <p className="mt-1 text-[14px] font-medium text-subtle-black">
        No challenges yet
      </p>
      <p className="max-w-[380px] text-[13px] leading-[20px] text-gray">
        Think will keep showing its built-in 5-minute sprint until you create
        one.
      </p>
    </div>
  );
}
