"use client";

import { Lightbulb, Shuffle } from "lucide-react";
import { ThinkPrompt } from "@/types/think";

interface LivePromptStatusProps {
  /** The prompt Think is showing today, or null for the automatic question. */
  livePrompt: ThinkPrompt | null;
  /** The admin's local day, YYYY-MM-DD ("" until the list loads). */
  today: string;
}

/** Status first: what Think is showing right now. */
export default function LivePromptStatus({
  livePrompt,
  today,
}: LivePromptStatusProps) {
  return (
    <section
      className={`flex flex-col gap-3 rounded-[16px] border p-5 min-[300px]:flex-row min-[300px]:items-start min-[300px]:gap-4 sm:p-6 ${
        livePrompt
          ? "border-violet/30 bg-light-violet/40"
          : "border-light-gray bg-gray-5"
      }`}
    >
      <div
        className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] ${
          livePrompt ? "bg-violet text-white" : "bg-gray-6 text-dark-gray"
        }`}
      >
        {livePrompt ? <Lightbulb size={20} /> : <Shuffle size={20} />}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-violet">
          Live on Think today
        </p>
        {livePrompt ? (
          <>
            <h3 className="text-[17px] font-semibold leading-[24px] text-subtle-black break-words sm:text-[18px]">
              {livePrompt.text}
            </h3>
            <p className="text-[13px] leading-[20px] text-gray break-words">
              {!livePrompt.scheduledFor
                ? "Today's turn in the daily rotation."
                : livePrompt.scheduledFor < today
                  ? `Scheduled for ${livePrompt.scheduledFor}, and stays up until a newer prompt takes over.`
                  : `Scheduled for ${today}.`}
            </p>
          </>
        ) : (
          <>
            <h3 className="text-[17px] font-semibold leading-[24px] text-subtle-black break-words sm:text-[18px]">
              Automatic question pick
            </h3>
            <p className="text-[13px] leading-[20px] text-gray break-words">
              No written prompt is on for {today || "today"}, so Think shows a
              question from Manage Questions. Write a prompt below to replace
              it.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
