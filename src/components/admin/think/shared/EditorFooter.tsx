"use client";

interface EditorFooterProps {
  /** The status/toggle shown on the left of the footer. */
  children: React.ReactNode;
  saving: boolean;
  /** Disables Save (it is always disabled while saving). */
  saveDisabled: boolean;
  onCancel: () => void;
  onSave: () => void;
}

/** The bottom row of an admin form: a status slot plus Cancel and Save. */
export default function EditorFooter({
  children,
  saving,
  saveDisabled,
  onCancel,
  onSave,
}: EditorFooterProps) {
  return (
    <div className="flex flex-col gap-4 border-t border-light-gray pt-5 sm:flex-row sm:items-center sm:justify-between">
      {children}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-[44px] flex-1 items-center justify-center rounded-[10px] border border-light-gray px-5 text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer sm:flex-none"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saveDisabled}
          className="inline-flex h-[44px] flex-1 items-center justify-center rounded-[10px] bg-violet px-6 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer sm:flex-none"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
