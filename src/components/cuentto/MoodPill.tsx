import { ButtonHTMLAttributes } from "react";
import { Mood } from "@/types/mood";
import { getMoodPalette } from "@/lib/moodPalette";

interface MoodPillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Leave out for the "All" pill, which has no dot. */
  mood?: Partial<Omit<Mood, "id">>;
  selected: boolean;
}

/**
 * One pill of a mood filter: a white outlined pill with the mood's dot, solid
 * violet when selected. Shared by Profile, Share and Think so they can't drift
 * apart; each page passes its own click handler and ARIA state.
 */
export default function MoodPill({
  mood,
  selected,
  className = "",
  children,
  ...rest
}: MoodPillProps) {
  const palette = mood && getMoodPalette(mood);
  const dotColor = selected ? "#FFFFFF" : palette?.accent;

  return (
    <button
      type="button"
      className={`inline-flex h-8 shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-full border text-[13px] font-medium transition-all duration-150 active:scale-95 ${
        mood ? "px-3" : "px-[15px]"
      } ${
        selected
          ? "border-[#6D4BE0] bg-[#6D4BE0] text-white"
          : "border-[#E6E4E9] bg-white text-[#2B2735] hover:bg-gray-5"
      } ${className}`}
      {...rest}
    >
      {palette && (
        <span
          aria-hidden
          className="h-2 w-2 shrink-0 rounded-full"
          style={
            palette.ring
              ? { border: `2px solid ${dotColor}` }
              : { backgroundColor: dotColor }
          }
        />
      )}
      {children ?? mood?.title}
    </button>
  );
}
