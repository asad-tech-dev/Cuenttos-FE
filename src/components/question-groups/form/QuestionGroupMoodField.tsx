"use client";

import { ReactNode } from "react";
import { Control, Controller } from "react-hook-form";
import { RefreshCw } from "lucide-react";
import FormField from "@/components/common/FormField";
import { QuestionGroupFormData } from "@/lib/schemas/questionGroup";
import { Mood } from "@/types/mood";

interface QuestionGroupMoodFieldProps {
  control: Control<QuestionGroupFormData>;
  error?: string;
  loading: boolean;
  moods: Mood[];
  moodsLoading: boolean;
  moodsError: string | null;
  onReloadMoods: () => void;
}

interface MoodFieldFrameProps {
  children: ReactNode;
}

/** The "Mood" label above a placeholder shown instead of the select. */
function MoodFieldFrame({ children }: MoodFieldFrameProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[13px] font-medium text-dark-gray">Mood</label>
      {children}
    </div>
  );
}

interface MoodReloadNoticeProps {
  containerClassName: string;
  messageClassName: string;
  message: string;
  actionLabel: string;
  onReload: () => void;
}

/** A message with a reload button, for when moods failed or came back empty. */
function MoodReloadNotice({
  containerClassName,
  messageClassName,
  message,
  actionLabel,
  onReload,
}: MoodReloadNoticeProps) {
  return (
    <MoodFieldFrame>
      <div className={containerClassName}>
        <p className={messageClassName}>{message}</p>
        <button
          type="button"
          onClick={onReload}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-violet transition-colors hover:text-dark-violet"
        >
          <RefreshCw size={13} />
          {actionLabel}
        </button>
      </div>
    </MoodFieldFrame>
  );
}

/**
 * The group's mood select, with loading, error (retry) and empty (refresh)
 * states while the mood list isn't usable yet.
 */
export default function QuestionGroupMoodField({
  control,
  error,
  loading,
  moods,
  moodsLoading,
  moodsError,
  onReloadMoods,
}: QuestionGroupMoodFieldProps) {
  if (moodsLoading) {
    return (
      <MoodFieldFrame>
        <div className="flex h-[48px] w-full items-center rounded-[10px] border border-light-gray bg-gray-6 px-4">
          <span className="h-3 w-32 animate-pulse rounded-full bg-light-gray" />
        </div>
        <p className="text-[12px] text-gray-7">Loading moods…</p>
      </MoodFieldFrame>
    );
  }

  if (moodsError) {
    return (
      <MoodReloadNotice
        containerClassName="flex items-center justify-between gap-3 rounded-[10px] border border-red/40 bg-red/5 px-4 py-3"
        messageClassName="text-[12px] text-red"
        message={moodsError}
        actionLabel="Retry"
        onReload={onReloadMoods}
      />
    );
  }

  if (moods.length === 0) {
    return (
      <MoodReloadNotice
        containerClassName="flex items-center justify-between gap-3 rounded-[10px] border border-light-gray bg-gray-5 px-4 py-3"
        messageClassName="text-[12px] text-gray-7"
        message="No moods available yet."
        actionLabel="Refresh"
        onReload={onReloadMoods}
      />
    );
  }

  return (
    <Controller
      control={control}
      name="moodId"
      render={({ field }) => (
        <FormField
          as="select"
          label="Mood"
          placeholder="Select a mood"
          error={error}
          disabled={loading}
          options={moods.map((mood) => ({
            value: mood.id,
            label: mood.title,
          }))}
          value={field.value ? String(field.value) : ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          name={field.name}
        />
      )}
    />
  );
}
