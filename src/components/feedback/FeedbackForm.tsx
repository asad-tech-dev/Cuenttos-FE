"use client";

import { useState } from "react";
import axios from "axios";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import Spinner from "@/components/common/Spinner";
import { submitFeedback } from "@/lib/api/feedback";
import {
  FEEDBACK_MESSAGE_MAX,
  FeedbackFormValues,
  feedbackSchema,
} from "@/lib/schemas/feedback";
import FeedbackCategoryPicker from "./FeedbackCategoryPicker";
import FeedbackRatingPicker from "./FeedbackRatingPicker";
import FeedbackSuccess from "./FeedbackSuccess";
import { CATEGORY_OPTIONS, DEFAULT_PLACEHOLDER } from "./feedbackOptions";

const EMPTY_FEEDBACK: FeedbackFormValues = {
  category: null,
  rating: null,
  message: "",
};
const SEND_FAILED = "We couldn't send your feedback. Please try again.";

/** The Feedback page's form, and its thank-you state once sent. */
export default function FeedbackForm() {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    // Errors appear when Send is pressed, then clear as each field is fixed.
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: EMPTY_FEEDBACK,
  });
  const [apiError, setApiError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const category = useWatch({ control, name: "category" });
  const message = useWatch({ control, name: "message" }) ?? "";
  const placeholder =
    CATEGORY_OPTIONS.find((option) => option.value === category)
      ?.placeholder ?? DEFAULT_PLACEHOLDER;
  const messageLength = message.length;

  const onSubmit = async ({ category, ...rest }: FeedbackFormValues) => {
    // Always set here: the schema rejects a missing category.
    if (!category) return;
    setApiError(null);
    try {
      await submitFeedback({ ...rest, category });
      setSent(true);
    } catch (error: unknown) {
      setApiError(
        axios.isAxiosError(error)
          ? error.response?.data?.message || SEND_FAILED
          : SEND_FAILED,
      );
    }
  };

  const startOver = () => {
    reset(EMPTY_FEEDBACK);
    setApiError(null);
    setSent(false);
  };

  return (
    <section className="rounded-[20px] border border-light-gray bg-white p-5 sm:p-8 min-w-0">
      {sent ? (
        <FeedbackSuccess onSendMore={startOver} />
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-8"
        >
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <FeedbackCategoryPicker
                value={field.value}
                onChange={field.onChange}
                error={errors.category?.message}
                disabled={isSubmitting}
              />
            )}
          />

          <Controller
            name="rating"
            control={control}
            render={({ field }) => (
              <FeedbackRatingPicker
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
              />
            )}
          />

          <div className="flex flex-col gap-3 min-w-0">
            <label
              htmlFor="feedback-message"
              className="text-[15px] font-semibold text-subtle-black"
            >
              Your feedback
            </label>
            <textarea
              id="feedback-message"
              rows={6}
              maxLength={FEEDBACK_MESSAGE_MAX}
              placeholder={placeholder}
              disabled={isSubmitting}
              aria-invalid={!!errors.message}
              aria-describedby="feedback-message-help"
              {...register("message", {
                onChange: () => apiError && setApiError(null),
              })}
              className={`w-full min-h-[160px] resize-none rounded-[16px] border bg-white px-4 py-3 text-[15px] leading-[23px] text-subtle-black placeholder-gray-7 outline-none transition-colors duration-200 focus:ring-2 focus:ring-light-violet disabled:opacity-60 ${
                errors.message
                  ? "border-red focus:border-red"
                  : "border-light-gray focus:border-violet"
              }`}
            />
            <div
              id="feedback-message-help"
              className="flex items-start justify-between gap-4"
            >
              <p className="text-[13px] text-dark-red">
                {errors.message?.message}
              </p>
              <p
                className={`shrink-0 text-[12px] font-medium tabular-nums ${
                  messageLength >= FEEDBACK_MESSAGE_MAX
                    ? "text-dark-red"
                    : "text-gray"
                }`}
              >
                {messageLength} / {FEEDBACK_MESSAGE_MAX}
              </p>
            </div>
          </div>

          {apiError && (
            <div
              role="alert"
              className="rounded-[16px] border border-red/40 bg-red/5 px-5 py-4 text-[14px] text-dark-red"
            >
              {apiError}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-light-gray pt-6">
            <p className="text-[13px] leading-[19px] text-gray">
              Sent from your account. Please don&apos;t include passwords or
              other private details.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex shrink-0 items-center justify-center gap-2 h-[46px] px-7 rounded-[100px] bg-gradient-to-r from-violet to-violet-3 text-white text-[14px] font-semibold shadow-[0_6px_18px_rgba(93,77,190,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(93,77,190,0.4)] disabled:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2 focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <>
                  <Spinner size="w-4 h-4" borderSize="border-2" />
                  Sending…
                </>
              ) : (
                <>
                  Send feedback
                  <Send size={16} aria-hidden />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
