"use client";

import { useRef } from "react";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { OptionIcon } from "@/components/icons";
import { useOutsideDismiss } from "@/hooks/useOutsideDismiss";

/** What the owner can do with a circle from its card or page. */
export type CircleAction = "members" | "edit" | "delete";

interface CircleCardMenuProps {
  circleName: string;
  open: boolean;
  /** Flips the menu open or closed (the "⋯" button). */
  onToggle: () => void;
  /** Closes the menu: a click outside it or Escape. */
  onClose: () => void;
  /** Whether Edit and Delete are offered (not for default circles). */
  canEdit: boolean;
  onSelect: (action: CircleAction) => void;
}

/** The "⋯" button on an owned circle's card and the actions menu it opens. */
export default function CircleCardMenu({
  circleName,
  open,
  onToggle,
  onClose,
  canEdit,
  onSelect,
}: CircleCardMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useOutsideDismiss(open, menuRef, onClose);

  return (
    <div className="relative z-10 -mr-1 -mt-1 shrink-0" ref={menuRef}>
      <button
        type="button"
        aria-label={`Actions for ${circleName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={onToggle}
        className={`flex h-[36px] w-[36px] items-center justify-center rounded-full text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30 ${
          open ? "bg-gray-6" : ""
        }`}
      >
        <OptionIcon width={4} height={16} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[42px] z-30 min-w-[210px] overflow-hidden rounded-[14px] border border-light-gray bg-white p-1 shadow-[0_16px_40px_rgba(15,15,15,0.12)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => onSelect("members")}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-subtle-black transition-colors duration-150 hover:bg-gray-6 cursor-pointer"
          >
            <UserPlus size={16} className="text-violet" />
            Manage members
          </button>
          {canEdit && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => onSelect("edit")}
                className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-subtle-black transition-colors duration-150 hover:bg-gray-6 cursor-pointer"
              >
                <Pencil size={16} className="text-gray" />
                Edit circle
              </button>
              <div className="mx-2 my-1 h-px bg-light-gray" />
              <button
                type="button"
                role="menuitem"
                onClick={() => onSelect("delete")}
                className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-red transition-colors duration-150 hover:bg-red/5 cursor-pointer"
              >
                <Trash2 size={16} />
                Delete circle
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
