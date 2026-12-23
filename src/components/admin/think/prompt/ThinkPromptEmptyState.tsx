"use client";

import { Lightbulb } from "lucide-react";

/** Shown in place of the prompt list before any prompt is written. */
export default function ThinkPromptEmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[16px] border border-dashed border-light-gray bg-gray-5 px-6 py-10 text-center">
      <Lightbulb size={22} className="text-gray-7" />
      <p className="text-[14px] font-medium text-subtle-black">
        No prompts written yet
      </p>
      <p className="max-w-[380px] text-[13px] leading-[20px] text-gray">
        Think keeps showing an automatic question until you write one.
      </p>
    </div>
  );
}
