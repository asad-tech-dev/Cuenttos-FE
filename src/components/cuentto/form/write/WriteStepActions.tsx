interface WriteStepActionsProps {
  /** The writing step is showing (the actions are hidden on later steps). */
  visible: boolean;
  /** Only signed-in writers can keep a draft. */
  canSaveDraft: boolean;
  savingDraft: boolean;
  onSaveDraft: () => void;
  onNext: () => void;
}

/** "Save as draft" and "Next" under the editor on the writing step. */
export default function WriteStepActions({
  visible,
  canSaveDraft,
  savingDraft,
  onSaveDraft,
  onNext,
}: WriteStepActionsProps) {
  return (
    <div className="w-full mt-8 sm:mt-[50px] flex flex-row justify-between items-center gap-4">
      {visible && (
        <>
          {canSaveDraft && (
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={savingDraft}
              className="h-[40px] px-4 text-[14px] rounded-[8px] font-medium bg-transparent text-black cursor-pointer disabled:opacity-50"
            >
              Save as draft
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="ml-auto w-[80px] h-[40px] text-[14px] rounded-[8px] font-medium bg-violet text-white cursor-pointer"
          >
            Next
          </button>
        </>
      )}
    </div>
  );
}
