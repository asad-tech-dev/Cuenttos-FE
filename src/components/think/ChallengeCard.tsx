"use client";

import { Zap } from "lucide-react";
import ClampedText from "@/components/common/ClampedText";
import { Challenge } from "@/types/think";
import { DEFAULT_CHALLENGE } from "./thinkUtils";

interface ChallengeCardProps {
  /** The admin-managed challenge; null shows the default sprint. */
  challenge: Challenge | null;
  onGo: () => void;
}

/** The amber "Challenge" card on the Think page. */
export default function ChallengeCard({ challenge, onGo }: ChallengeCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-dark-gray text-[12px] font-semibold tracking-[0.12em] uppercase">
        Challenge
      </p>
      <div className="flex flex-row flex-wrap items-center gap-4 rounded-[16px] border border-amber-200 bg-amber-50 px-5 py-4">
        <div className="shrink-0 w-12 h-12 rounded-[14px] bg-orange-400 text-white flex items-center justify-center">
          <Zap size={22} className="fill-white" />
        </div>
        {/* min-w-[160px] lets admin-authored copy of any length wrap
            onto its own row instead of crushing the button. */}
        <div className="flex-1 min-w-[160px]">
          <ClampedText
            text={challenge?.title ?? DEFAULT_CHALLENGE.title}
            className="text-amber-700 text-[12px] font-bold tracking-[0.08em] uppercase"
          />
          {/* The full instructions, never cut off — a challenge's
              rules can run several lines. */}
          <p className="text-[14px] text-subtle-black whitespace-pre-line break-words">
            {challenge?.description ?? DEFAULT_CHALLENGE.description}
          </p>
        </div>
        <button
          type="button"
          onClick={onGo}
          className="shrink-0 inline-flex items-center justify-center h-[38px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
        >
          Go
        </button>
      </div>
    </div>
  );
}
