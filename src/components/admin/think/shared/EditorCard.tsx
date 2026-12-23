"use client";

import type { LucideIcon } from "lucide-react";

interface EditorCardProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

/** The bordered card that holds a create/edit form, headed by an icon and title. */
export default function EditorCard({
  icon: Icon,
  title,
  children,
}: EditorCardProps) {
  return (
    <section className="flex flex-col gap-5 rounded-[16px] border border-violet/30 bg-white p-5 sm:p-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon size={18} className="shrink-0 text-violet" />
        <h3 className="min-w-0 text-[16px] font-semibold text-subtle-black break-words">
          {title}
        </h3>
      </div>

      {children}
    </section>
  );
}
