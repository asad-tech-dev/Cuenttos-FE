import { Plus } from "lucide-react";

interface NewCircleTileProps {
  onClick: () => void;
}

/** Dashed tile at the end of "My circles" that starts a new circle. */
export default function NewCircleTile({ onClick }: NewCircleTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[176px] w-full flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-violet/25 bg-light-violet/15 p-6 text-center transition-all duration-200 hover:border-violet/60 hover:bg-light-violet/35 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
    >
      <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white text-violet shadow-[0_6px_16px_rgba(93,77,190,0.15)] transition-transform duration-200 group-hover:scale-105">
        <Plus size={22} strokeWidth={2.5} />
      </span>
      <span className="text-[15px] font-semibold text-violet">
        Start a new circle
      </span>
      <span className="max-w-[240px] text-[13px] leading-[19px] text-gray">
        Family, close friends, a book club: share with just the people who
        matter.
      </span>
    </button>
  );
}
