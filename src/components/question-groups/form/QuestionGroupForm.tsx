"use client";

import { useState } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import axios from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  QuestionGroupSchema,
  QuestionGroupFormData,
  MIN_QUESTIONS_PER_GROUP,
} from "@/lib/schemas/questionGroup";
import {
  createQuestionGroup,
  updateQuestionGroup,
} from "@/lib/api/questionGroup";
import QuestionGroupDetailsStep from "./QuestionGroupDetailsStep";
import QuestionGroupFormActions from "./QuestionGroupFormActions";
import QuestionGroupQuestionsStep from "./QuestionGroupQuestionsStep";
import QuestionGroupStepper from "./QuestionGroupStepper";
import {
  QuestionGroupFormMode,
  Step,
  emptyValues,
  hasQuestionGroupChanges,
  slideVariants,
} from "./questionGroupFormConfig";
import { useQuestionGroupMoods } from "./useQuestionGroupMoods";

interface QuestionGroupFormProps {
  mode?: QuestionGroupFormMode;
  groupId?: number;
  initialValues?: QuestionGroupFormData;
}

export default function QuestionGroupForm({
  mode = "create",
  groupId,
  initialValues,
}: QuestionGroupFormProps = {}) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<QuestionGroupFormData>({
    resolver: zodResolver(QuestionGroupSchema),
    mode: "onChange",
    defaultValues: initialValues ?? emptyValues,
  });

  const { moods, moodsLoading, moodsError, loadMoods } =
    useQuestionGroupMoods();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const canRemoveQuestion = fields.length > MIN_QUESTIONS_PER_GROUP;

  // Step 2 tags each question with the mood it's being added to; the select
  // stores the id as a string, hence the Number() comparison.
  const watchedMoodId = useWatch({ control, name: "moodId" });
  const selectedMood = moods.find((mood) => mood.id === Number(watchedMoodId));

  const handleAddQuestion = () => {
    if (loading) return;
    append({ text: "", isAnswer: true });
  };

  const handleRemoveQuestion = (index: number) => {
    if (!canRemoveQuestion || loading) return;
    remove(index);
  };

  const onCancel = () => router.push("/admin/manage-questions");

  const isEdit = mode === "edit" && typeof groupId === "number";

  const handleToggleIsAnswer = (index: number, next: boolean) => {
    setValue(`questions.${index}.isAnswer`, next, { shouldDirty: true });
  };

  const goToStep = async (target: Step) => {
    if (target === currentStep || loading) return;
    if (target > currentStep) {
      const valid = await trigger(["title", "description", "moodId"]);
      if (!valid) return;
    }
    setDirection(target > currentStep ? 1 : -1);
    setCurrentStep(target);
  };

  const onSubmit = async (data: QuestionGroupFormData) => {
    if (isEdit && !hasQuestionGroupChanges(data, initialValues)) {
      toast.info("No changes to save");
      return;
    }

    try {
      setLoading(true);
      setSubmitError(null);
      if (isEdit) {
        await updateQuestionGroup(groupId as number, data);
        toast.success("Question group updated");
      } else {
        await createQuestionGroup(data);
        toast.success("Question group created");
      }
      router.push("/admin/manage-questions");
    } catch (err: unknown) {
      const fallback = isEdit
        ? "Could not update the question group. Please try again."
        : "Could not create the question group. Please try again.";
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : fallback;
      setSubmitError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const onError = () => {
    if (errors.title || errors.description || errors.moodId) {
      setDirection(-1);
      setCurrentStep(1);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onError)}
      className="flex flex-col gap-8"
      noValidate
    >
      <QuestionGroupStepper
        currentStep={currentStep}
        loading={loading}
        onStepClick={goToStep}
      />

      <div className="relative">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col gap-8"
          >
            {currentStep === 1 ? (
              <QuestionGroupDetailsStep
                control={control}
                register={register}
                errors={errors}
                loading={loading}
                moods={moods}
                moodsLoading={moodsLoading}
                moodsError={moodsError}
                onReloadMoods={loadMoods}
              />
            ) : (
              <QuestionGroupQuestionsStep
                fields={fields}
                control={control}
                register={register}
                errors={errors}
                selectedMood={selectedMood}
                loading={loading}
                canRemoveQuestion={canRemoveQuestion}
                onToggleIsAnswer={handleToggleIsAnswer}
                onRemoveQuestion={handleRemoveQuestion}
                onAddQuestion={handleAddQuestion}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {submitError && (
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[10px] border border-red/30 bg-red/5 px-4 py-3 text-[13px] text-red"
        >
          {submitError}
        </motion.p>
      )}

      <QuestionGroupFormActions
        currentStep={currentStep}
        loading={loading}
        isEdit={isEdit}
        onCancel={onCancel}
        onBack={() => goToStep(1)}
        onNext={() => goToStep(2)}
      />
    </form>
  );
}
