import { ReactNode } from "react";
import { Control, UseFormRegisterReturn, useWatch } from "react-hook-form";
import { Timer } from "lucide-react";
import { MicIcon } from "@/components/icons";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { formatChallengeTime } from "../cuenttoFormUtils";

interface ComposerToolbarProps {
  /** A timed challenge is running, so its countdown is shown. */
  showTimer: boolean;
  /** The countdown's length is known (otherwise a placeholder is shown). */
  timerReady: boolean;
  secondsLeft: number;
  /** The form's read-only reading-time field. */
  durationField: UseFormRegisterReturn<"duration">;
  /** The form's control, to read the current reading time for sizing. */
  control: Control<CuenttoCreateData>;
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
  control,
  children,
}: ComposerToolbarProps) {
  const duration = useWatch({ control, name: "duration" });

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
          {/* The field is as wide as its number (at least 10px, as before),
              so readings of 10+ minutes aren't cut off: an invisible copy of
              the number sets the width and the input fills it. */}
          <span className="relative inline-block min-w-[10px]">
            <span
              aria-hidden
              className="invisible block whitespace-pre text-[16px] font-medium"
            >
              {duration ?? ""}
            </span>
            <input
              {...durationField}
              type="number"
              className="absolute inset-0 text-dark-violet font-medium w-full text-[16px] bg-none outline-none  placeholder-black no-spinner"
              readOnly
            />
          </span>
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
