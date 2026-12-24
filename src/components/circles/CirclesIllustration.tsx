import { UsersRound } from "lucide-react";

/** Two overlapping soft circles behind a people badge, for empty states. */
export default function CirclesIllustration() {
  return (
    <div className="relative flex h-[96px] w-[120px] items-center justify-center">
      <span className="absolute left-0 top-3 h-[64px] w-[64px] rounded-full bg-light-violet" />
      <span className="absolute right-0 top-3 h-[64px] w-[64px] rounded-full bg-[#FFE4D6]" />
      <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-gray-5 bg-white text-violet shadow-[0_8px_24px_rgba(93,77,190,0.15)]">
        <UsersRound size={30} />
      </span>
    </div>
  );
}
