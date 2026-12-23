"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import VioletButton from "@/components/buttons/VioletButton";
import { Step } from "./questionGroupFormConfig";

interface QuestionGroupFormActionsProps {
  currentStep: Step;
  loading: boolean;
  isEdit: boolean;
  onCancel: () => void;
  onBack: () => void;
  onNext: () => void;
}

/** Footer buttons: Cancel/Back on the left, Next/submit on the right. */
export default function QuestionGroupFormActions({
  currentStep,
  loading,
  isEdit,
  onCancel,
  onBack,
  onNext,
}: QuestionGroupFormActionsProps) {
  return (
    <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
      {currentStep === 1 ? (
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] border border-light-gray bg-white px-6 text-[14px] font-semibold text-dark-gray transition-colors duration-200 hover:border-gray-7 hover:text-subtle-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
      ) : (
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="group inline-flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-light-gray bg-white px-6 text-[14px] font-semibold text-dark-gray transition-colors duration-200 hover:border-violet hover:text-violet disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          Back
        </button>
      )}

      {currentStep === 1 ? (
        <button
          type="button"
          onClick={onNext}
          disabled={loading}
          className="group inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-violet px-6 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgba(93,77,190,0.25)] transition-all duration-200 hover:bg-dark-violet hover:shadow-[0_10px_28px_rgba(93,77,190,0.35)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-[180px]"
        >
          Next
          <ArrowRight
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      ) : (
        <VioletButton
          text={isEdit ? "Save Changes" : "Create Question"}
          loading={loading}
          className="h-[44px] w-full text-[14px] sm:w-[180px]"
          type="submit"
        />
      )}
    </div>
  );
}
