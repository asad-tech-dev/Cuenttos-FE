"use client";

import { ThinkPrompt } from "@/types/think";

interface ThinkPromptGroupProps {
  title: string;
  /** Short explanation shown after the count. */
  note: string;
  items: ThinkPrompt[];
  renderItem: (prompt: ThinkPrompt) => React.ReactNode;
}

/** A titled, counted section of the prompt list; renders nothing when empty. */
export default function ThinkPromptGroup({
  title,
  note,
  items,
  renderItem,
}: ThinkPromptGroupProps) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-dark-gray">
          {title}
        </h3>
        <span className="rounded-full bg-gray-6 px-2.5 py-1 text-[11px] font-semibold text-dark-gray tabular-nums">
          {items.length}
        </span>
        <span className="text-[12px] text-gray-7">{note}</span>
      </div>
      <ul className="flex flex-col gap-2">{items.map(renderItem)}</ul>
    </section>
  );
}
