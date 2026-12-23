"use client";

import {
  CalendarClock,
  Pencil,
  Timer,
  TimerOff,
  Trash2,
  Zap,
} from "lucide-react";
import { Challenge } from "@/types/think";
import Toggle from "@/components/common/Toggle";
import {
  describeWindow,
  formatDuration,
  offThinkReason,
} from "./challengeUtils";

interface ChallengeCardProps {
  challenge: Challenge;
  /** Whether this is the challenge Think is showing right now. */
  isLive: boolean;
  /** Whether this challenge's active switch is waiting on the server. */
  toggling: boolean;
  onToggle: (challenge: Challenge, next: boolean) => void;
  onEdit: (challenge: Challenge) => void;
  onDelete: (challenge: Challenge) => void;
}

/** One challenge in the admin list: status, active switch, window and actions. */
export default function ChallengeCard({
  challenge,
  isLive,
  toggling,
  onToggle,
  onEdit,
  onDelete,
}: ChallengeCardProps) {
  const notShownReason = isLive ? null : offThinkReason(challenge);
  return (
    <li
      className={`flex flex-col gap-4 rounded-[16px] border bg-white p-5 transition-all duration-300 sm:p-6 ${
        isLive
          ? "border-violet/40 shadow-[0_10px_30px_rgba(93,77,190,0.08)]"
          : "border-light-gray hover:border-violet/40"
      }`}
    >
      <div className="flex flex-col gap-3 min-[300px]:flex-row min-[300px]:items-start min-[300px]:gap-4">
        <div
          className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] ${
            isLive ? "bg-violet text-white" : "bg-light-violet text-violet"
          }`}
        >
          <Zap size={20} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16px] font-semibold text-subtle-black break-words">
              {challenge.title}
            </h3>
            {isLive && (
              <span className="shrink-0 rounded-full bg-violet px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                On Think now
              </span>
            )}
            {notShownReason && (
              <span className="shrink-0 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                {notShownReason}
              </span>
            )}
          </div>
          <p className="text-[13px] leading-[20px] text-gray break-words">
            {challenge.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`hidden text-[11px] font-semibold uppercase tracking-[0.06em] sm:inline ${
              challenge.isActive ? "text-violet" : "text-gray-7"
            }`}
          >
            {challenge.isActive ? "Active" : "Inactive"}
          </span>
          <Toggle
            checked={challenge.isActive}
            loading={toggling}
            onChange={(next) => onToggle(challenge, next)}
            size="sm"
            ariaLabel={`${challenge.isActive ? "Deactivate" : "Activate"} ${challenge.title}`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-light-gray pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-6 px-3 py-1 text-[11px] font-semibold text-dark-gray tabular-nums">
            {challenge.durationSeconds == null ? (
              <TimerOff size={12} />
            ) : (
              <Timer size={12} />
            )}
            {formatDuration(challenge.durationSeconds)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-gray-7">
            <CalendarClock size={12} className="shrink-0" />
            <span className="break-words">{describeWindow(challenge)}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(challenge)}
            aria-label={`Edit ${challenge.title}`}
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full text-subtle-black transition-colors duration-200 hover:bg-light-gray/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30 cursor-pointer"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(challenge)}
            aria-label={`Delete ${challenge.title}`}
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30 cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </li>
  );
}
