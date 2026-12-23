"use client";

import { Plus } from "lucide-react";

interface ManagerIntroProps {
  /** The explanatory copy shown on the left. */
  children: React.ReactNode;
  /** Whether the "New …" button is shown (hidden while a form is open). */
  showCreate: boolean;
  createLabel: string;
  onCreate: () => void;
}

/** The intro line above an admin list, with its "New …" button. */
export default function ManagerIntro({
  children,
  showCreate,
  createLabel,
  onCreate,
}: ManagerIntroProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-[560px] text-[13px] leading-[20px] text-gray">
        {children}
      </p>
      {showCreate && (
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-violet px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 cursor-pointer sm:w-fit"
        >
          <Plus size={18} />
          {createLabel}
        </button>
      )}
    </div>
  );
}
