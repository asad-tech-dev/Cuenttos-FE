"use client";

import { Check } from "lucide-react";

interface SongOptionRowProps {
  selected: boolean;
  onSelect: () => void;
  /** The cover (or icon tile) shown before the radio button. */
  art: React.ReactNode;
  title: string;
  subtitle: string;
}

/** A row in the drawer: cover/preview plus a radio option for the song. */
export default function SongOptionRow({
  selected,
  onSelect,
  art,
  title,
  subtitle,
}: SongOptionRowProps) {
  return (
    <li
      className={`flex min-w-0 items-center gap-3 rounded-[12px] border p-2 transition-colors duration-200 ${
        selected
          ? "border-violet bg-light-violet/40"
          : "border-transparent hover:bg-gray-5"
      }`}
    >
      {art}
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-3 self-stretch text-left cursor-pointer focus:outline-none focus-visible:underline"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            className={`truncate text-[14px] font-medium leading-[20px] ${
              selected ? "text-violet" : "text-subtle-black"
            }`}
          >
            {title}
          </span>
          <span className="truncate text-[12px] leading-[18px] text-gray-7">
            {subtitle}
          </span>
        </span>
        <span
          aria-hidden
          className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
            selected ? "border-violet bg-violet" : "border-light-gray bg-white"
          }`}
        >
          {selected && <Check size={12} strokeWidth={3} className="text-white" />}
        </span>
      </button>
    </li>
  );
}
