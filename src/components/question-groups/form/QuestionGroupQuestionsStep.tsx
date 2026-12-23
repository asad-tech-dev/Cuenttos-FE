"use client";

import {
  Control,
  FieldArrayWithId,
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";
import { Plus } from "lucide-react";
import { QuestionGroupFormData } from "@/lib/schemas/questionGroup";
import { Mood } from "@/types/mood";
import FormStepSection from "./FormStepSection";
import QuestionGroupQuestionItem from "./QuestionGroupQuestionItem";

interface QuestionGroupQuestionsStepProps {
  fields: FieldArrayWithId<QuestionGroupFormData, "questions", "id">[];
  control: Control<QuestionGroupFormData>;
  register: UseFormRegister<QuestionGroupFormData>;
  errors: FieldErrors<QuestionGroupFormData>;
  selectedMood?: Mood;
  loading: boolean;
  canRemoveQuestion: boolean;
  onToggleIsAnswer: (index: number, next: boolean) => void;
  onRemoveQuestion: (index: number) => void;
  onAddQuestion: () => void;
}

/** Step 2: the group's question list, with add/remove and list-level errors. */
export default function QuestionGroupQuestionsStep({
  fields,
  control,
  register,
  errors,
  selectedMood,
  loading,
  canRemoveQuestion,
  onToggleIsAnswer,
  onRemoveQuestion,
  onAddQuestion,
}: QuestionGroupQuestionsStepProps) {
  return (
    <FormStepSection
      eyebrow="Step 2 of 2"
      title="Add Questions"
      description="Add as many questions as you need to guide the writer."
    >
      <div className="flex flex-col gap-5">
        {fields.map((field, index) => (
          <QuestionGroupQuestionItem
            key={field.id}
            index={index}
            control={control}
            register={register}
            error={errors.questions?.[index]?.text?.message}
            selectedMood={selectedMood}
            loading={loading}
            canRemove={canRemoveQuestion}
            onToggleIsAnswer={onToggleIsAnswer}
            onRemove={onRemoveQuestion}
          />
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onAddQuestion}
          disabled={loading}
          className="group inline-flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-light-gray bg-white text-[14px] font-semibold text-violet transition-colors duration-200 hover:border-violet hover:bg-light-violet/40 disabled:cursor-not-allowed disabled:text-gray-7 disabled:hover:border-light-gray disabled:hover:bg-white"
        >
          <Plus
            size={16}
            className="transition-transform duration-200 group-hover:rotate-90"
          />
          Add question
        </button>
        <p className="text-center text-[12px] text-gray-7">
          {fields.length} {fields.length === 1 ? "question" : "questions"} added
        </p>
      </div>

      {errors.questions?.root?.message && (
        <p className="text-[12px] text-red">{errors.questions.root.message}</p>
      )}
    </FormStepSection>
  );
}
