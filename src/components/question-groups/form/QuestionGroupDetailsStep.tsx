"use client";

import { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import FormField from "@/components/common/FormField";
import { QuestionGroupFormData } from "@/lib/schemas/questionGroup";
import { Mood } from "@/types/mood";
import FormStepSection from "./FormStepSection";
import QuestionGroupMoodField from "./QuestionGroupMoodField";

interface QuestionGroupDetailsStepProps {
  control: Control<QuestionGroupFormData>;
  register: UseFormRegister<QuestionGroupFormData>;
  errors: FieldErrors<QuestionGroupFormData>;
  loading: boolean;
  moods: Mood[];
  moodsLoading: boolean;
  moodsError: string | null;
  onReloadMoods: () => void;
}

/** Step 1: the group's title, mood and optional description. */
export default function QuestionGroupDetailsStep({
  control,
  register,
  errors,
  loading,
  moods,
  moodsLoading,
  moodsError,
  onReloadMoods,
}: QuestionGroupDetailsStepProps) {
  return (
    <FormStepSection
      eyebrow="Step 1 of 2"
      title="Add Group Details"
      description="Give this group a clear title so admins can find it later."
    >
      <FormField
        label="Title"
        placeholder="e.g. Morning Reflection Prompts"
        error={errors.title?.message}
        {...register("title")}
      />

      <QuestionGroupMoodField
        control={control}
        error={errors.moodId?.message}
        loading={loading}
        moods={moods}
        moodsLoading={moodsLoading}
        moodsError={moodsError}
        onReloadMoods={onReloadMoods}
      />

      <FormField
        as="textarea"
        label="Description"
        optional
        placeholder="Briefly describe what this group of questions is for."
        rows={3}
        error={errors.description?.message}
        {...register("description")}
      />
    </FormStepSection>
  );
}
