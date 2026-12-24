import {
  QuestionGroupFormData,
  DEFAULT_QUESTIONS_PER_GROUP,
} from "@/lib/schemas/questionGroup";

export type QuestionGroupFormMode = "create" | "edit";
export type Step = 1 | 2;

/** The form's two steps, in order, as shown in the stepper. */
export const STEPS: { number: Step; label: string }[] = [
  { number: 1, label: "Group Details" },
  { number: 2, label: "Add Questions" },
];

/** Starting values for a new group. */
export const emptyValues: QuestionGroupFormData = {
  title: "",
  description: "",
  moodId: 0,
  questions: Array.from({ length: DEFAULT_QUESTIONS_PER_GROUP }, () => ({
    text: "",
    isAnswer: true,
  })),
};

/** Slide-in/out motion variants for moving between steps (`custom` = direction). */
export const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -60 : 60,
    opacity: 0,
  }),
};

/** Whether the submitted values differ from the group's initial values. */
export const hasQuestionGroupChanges = (
  data: QuestionGroupFormData,
  initialValues: QuestionGroupFormData | undefined,
) => {
  if (!initialValues) return true;
  if (data.title !== (initialValues.title ?? "")) return true;
  if ((data.description ?? "") !== (initialValues.description ?? ""))
    return true;
  if (Number(data.moodId) !== Number(initialValues.moodId ?? 0)) return true;
  if (data.questions.length !== (initialValues.questions?.length ?? 0))
    return true;
  return data.questions.some((q, i) => {
    const initial = initialValues.questions?.[i];
    return (
      q.text !== (initial?.text ?? "") ||
      (q.description ?? null) !== (initial?.description ?? null) ||
      q.isAnswer !== (initial?.isAnswer ?? true)
    );
  });
};
