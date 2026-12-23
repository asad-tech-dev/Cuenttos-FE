"use client";

import { motion } from "motion/react";
import { Control, Controller, UseFormRegister } from "react-hook-form";
import { Trash2 } from "lucide-react";
import FormField from "@/components/common/FormField";
import Toggle from "@/components/common/Toggle";
import MoodTag from "@/components/common/MoodTag";
import { QuestionGroupFormData } from "@/lib/schemas/questionGroup";
import { Mood } from "@/types/mood";

interface QuestionGroupQuestionItemProps {
  index: number;
  control: Control<QuestionGroupFormData>;
  register: UseFormRegister<QuestionGroupFormData>;
  error?: string;
  /** The mood picked in step 1, shown as a tag on the question. */
  selectedMood?: Mood;
  loading: boolean;
  canRemove: boolean;
  onToggleIsAnswer: (index: number, next: boolean) => void;
  onRemove: (index: number) => void;
}

/** One question card: number, mood tag, "Answer On/Off" toggle, remove, text. */
export default function QuestionGroupQuestionItem({
  index,
  control,
  register,
  error,
  selectedMood,
  loading,
  canRemove,
  onToggleIsAnswer,
  onRemove,
}: QuestionGroupQuestionItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(0.08 * index, 0.32),
        ease: "easeOut",
      }}
      whileHover={{ y: -2 }}
      className="flex flex-col gap-3 rounded-[12px] border border-light-gray bg-gray-5 p-5 transition-colors duration-200 focus-within:border-violet focus-within:bg-white hover:border-violet/40"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <motion.span
            whileHover={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.4 }}
            className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-violet text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(93,77,190,0.3)]"
          >
            {index + 1}
          </motion.span>
          {/* Wraps the mood pill under the label on narrow
              cards instead of squeezing the toggle row. */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-dark-gray">
              Question {index + 1}
            </p>
            <MoodTag title={selectedMood?.title} color={selectedMood?.color} />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name={`questions.${index}.isAnswer` as const}
              render={({ field: { value } }) => (
                <>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                      value ? "text-violet" : "text-gray-7"
                    }`}
                  >
                    Answer {value ? "On" : "Off"}
                  </span>
                  <Toggle
                    checked={!!value}
                    disabled={loading}
                    size="sm"
                    ariaLabel={`Toggle isAnswer for question ${index + 1}`}
                    onChange={(next) => onToggleIsAnswer(index, next)}
                  />
                </>
              )}
            />
          </div>

          {canRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              disabled={loading}
              aria-label={`Remove question ${index + 1}`}
              className="flex h-[28px] w-[28px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      <FormField
        as="textarea"
        label={`What would you like to ask?`}
        placeholder="Write your question here…"
        rows={3}
        error={error}
        {...register(`questions.${index}.text` as const)}
      />
    </motion.div>
  );
}
