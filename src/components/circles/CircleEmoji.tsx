import { UsersRound } from "lucide-react";
import { Group } from "@/types/group";
import { circleTint } from "@/lib/circles";

interface CircleEmojiProps {
  circle: Pick<Group, "emoji"> & { id?: number };
  size?: "md" | "lg";
  tone?: "tint" | "onViolet";
}

/**
 * The circle's emoji in a rounded tile, or a people icon when it has none.
 * "tint" uses the circle's own soft colour; "onViolet" is for the violet
 * header cards.
 */
export default function CircleEmoji({
  circle,
  size = "md",
  tone = "tint",
}: CircleEmojiProps) {
  const box =
    size === "lg"
      ? "h-[72px] w-[72px] sm:h-[84px] sm:w-[84px] rounded-[22px] text-[36px] sm:text-[42px]"
      : "h-[52px] w-[52px] rounded-[16px] text-[26px]";
  const colours =
    tone === "onViolet"
      ? "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm"
      : `${circleTint(circle.id ?? 0).tile} ring-1 ${circleTint(circle.id ?? 0).ring}`;
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center ${box} ${colours}`}
    >
      {circle.emoji?.trim() || (
        <UsersRound size={size === "lg" ? 34 : 24} strokeWidth={2} />
      )}
    </span>
  );
}
