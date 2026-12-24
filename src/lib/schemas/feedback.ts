import { z } from "zod";

/** Kept in step with the API's FEEDBACK_CATEGORIES. */
export const FEEDBACK_CATEGORIES = [
  "suggestion",
  "bug",
  "compliment",
  "other",
] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_MESSAGE_MIN = 10;
export const FEEDBACK_MESSAGE_MAX = 2000;

export const feedbackSchema = z.object({
  // Nothing is picked until the user chooses, so the form starts at null.
  category: z
    .enum(FEEDBACK_CATEGORIES)
    .nullable()
    // `: boolean` keeps null in the form's type (TypeScript would otherwise
    // narrow it away from this check).
    .refine((value): boolean => value !== null, {
      message: "Please choose what your feedback is about",
    }),
  // Optional 1-5 score for how the app is working for them.
  rating: z.number().int().min(1).max(5).nullable(),
  message: z
    .string()
    .trim()
    .min(
      FEEDBACK_MESSAGE_MIN,
      `Please write at least ${FEEDBACK_MESSAGE_MIN} characters`,
    )
    .max(
      FEEDBACK_MESSAGE_MAX,
      `Please keep it under ${FEEDBACK_MESSAGE_MAX} characters`,
    ),
});

export type FeedbackFormValues = z.infer<typeof feedbackSchema>;
/** What is sent to the API: a validated form, so a category is always set. */
export type FeedbackData = Omit<FeedbackFormValues, "category"> & {
  category: FeedbackCategory;
};
