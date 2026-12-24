"use client";

import { Plus, Trash2 } from "lucide-react";

interface RemovableFieldProps {
  /** Lower-case name used in the remove button's label ("Remove …"). */
  label: string;
  onRemove: () => void;
  children: React.ReactNode;
}

/**
 * An optional form field with the same trash button the challenge cards use,
 * so a setting that isn't needed (time limit, display dates) can be removed
 * instead of having to be emptied.
 */
export function RemovableField({
  label,
  onRemove,
  children,
}: RemovableFieldProps) {
  return (
    <div className="relative">
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        title={`Remove ${label}`}
        className="absolute -top-1.5 right-0 flex h-[28px] w-[28px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30 cursor-pointer"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

interface AddFieldButtonProps {
  label: string;
  onClick: () => void;
}

/** Small button that adds a removed optional field back to the form. */
export function AddFieldButton({ label, onClick }: AddFieldButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-violet/50 px-3 py-1.5 text-[12px] font-semibold text-violet transition-colors duration-200 hover:border-violet hover:bg-light-violet/50 cursor-pointer"
    >
      <Plus size={13} />
      {label}
    </button>
  );
}
