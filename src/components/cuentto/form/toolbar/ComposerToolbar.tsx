import { ReactNode } from "react";
import { UseFormRegisterReturn } from "react-hook-form";
import { Timer } from "lucide-react";
import { MicIcon } from "@/components/icons";
import { formatChallengeTime } from "../cuenttoFormUtils";

interface ComposerToolbarProps {
  /** A timed challenge is running, so its countdown is shown. */
  showTimer: boolean;
  /** The countdown's length is known (otherwise a placeholder is shown). */
  timerReady: boolean;
  secondsLeft: number;
  /** The form's read-only reading-time field. */
  durationField: UseFormRegisterReturn<"duration">;
  /** The music controls, shown after the mic icon. */
  children: ReactNode;
}

/**
 * The bar above the writing step: challenge countdown, reading time, mic
 * and music controls.
 */
export default function ComposerToolbar({
  showTimer,
  timerReady,
  secondsLeft,
  durationField,
  children,
}: ComposerToolbarProps) {
  return (
    <div className="flex w-full flex-wrap justify-between gap-3 pb-[20px] border-b border-light-gray">
      <div className="flex flex-row gap-3 items-center">
        {showTimer && (
          <span className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-[100px] bg-light-violet text-violet text-[14px] font-semibold tabular-nums">
            <Timer size={14} />
            {timerReady ? formatChallengeTime(secondsLeft) : "–:––"}
          </span>
        )}
        <div className="flex flex-row gap-[5px] items-center">
          <input
            {...durationField}
            type="number"
            className="text-dark-violet font-medium w-[10px] text-[16px] bg-none outline-none  placeholder-black no-spinner"
            readOnly
          />
          <p className="text-dark-violet text-[16px] font-medium">min read</p>
        </div>
      </div>
      <div className="flex flex-row items-center gap-6 sm:gap-[40px]">
        <MicIcon
          width={14}
          height={19}
          className="cursor-pointer text-gray-9"
        />
        {children}
      </div>
    </div>
  );
}
