"use client";

import { Lightbulb, X } from "lucide-react";
import { Music } from "@/types/music";
import FormField from "@/components/common/FormField";
import Toggle from "@/components/common/Toggle";
import PromptMusicPicker from "../PromptMusicPicker";
import EditorCard from "../shared/EditorCard";
import EditorFooter from "../shared/EditorFooter";
import { ThinkPromptFormState } from "./thinkPromptUtils";

interface ThinkPromptFormProps {
  form: ThinkPromptFormState;
  /** The admin's local day, the earliest date a prompt can be scheduled for. */
  today: string;
  maxWords: number;
  wordCount: number;
  overLimit: boolean;
  saving: boolean;
  musics: Music[];
  musicsLoaded: boolean;
  musicsFailed: boolean;
  onChange: (form: ThinkPromptFormState) => void;
  onCancel: () => void;
  onSave: () => void;
}

/** The create/edit form for a Today's Prompt. */
export default function ThinkPromptForm({
  form,
  today,
  maxWords,
  wordCount,
  overLimit,
  saving,
  musics,
  musicsLoaded,
  musicsFailed,
  onChange,
  onCancel,
  onSave,
}: ThinkPromptFormProps) {
  const update = (patch: Partial<ThinkPromptFormState>) =>
    onChange({ ...form, ...patch });

  return (
    <EditorCard
      icon={Lightbulb}
      title={form.id === null ? "New prompt" : "Edit prompt"}
    >
      <div className="flex flex-col gap-1.5">
        <FormField
          as="textarea"
          label="Prompt"
          id="think-prompt-text"
          rows={3}
          value={form.text}
          onChange={(e) => update({ text: e.target.value })}
          placeholder="Think about a place you miss…"
          error={overLimit ? `Keep it to ${maxWords} words or fewer.` : undefined}
        />
        <p
          aria-live="polite"
          className={`self-end text-[12px] tabular-nums ${
            overLimit ? "font-semibold text-red" : "text-gray-7"
          }`}
        >
          {wordCount} / {maxWords} words
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:max-w-[280px]">
        <div className="relative">
          <FormField
            label="Show on"
            id="think-prompt-date"
            optional
            type="date"
            min={today || undefined}
            value={form.scheduledFor}
            onChange={(e) => update({ scheduledFor: e.target.value })}
            hint="Leave empty to add it to the daily rotation."
          />
          {form.scheduledFor && (
            <button
              type="button"
              onClick={() => update({ scheduledFor: "" })}
              aria-label="Clear date"
              title="Clear date"
              className="absolute -top-1.5 right-0 flex h-[28px] w-[28px] items-center justify-center rounded-full text-gray-7 transition-colors duration-200 hover:bg-red/10 hover:text-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/30 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <PromptMusicPicker
        songs={musics}
        loaded={musicsLoaded}
        failed={musicsFailed}
        value={form.musicId}
        onChange={(musicId) => update({ musicId })}
      />

      <EditorFooter
        saving={saving}
        saveDisabled={saving || overLimit || !form.text.trim()}
        onCancel={onCancel}
        onSave={onSave}
      >
        <label className="flex items-center gap-2.5">
          <Toggle
            checked={form.isActive}
            onChange={(next) => update({ isActive: next })}
            size="sm"
            ariaLabel="On"
          />
          <span className="text-[13px] font-medium text-subtle-black">
            {form.isActive ? "On" : "Off"}
            <span className="ml-1.5 font-normal text-gray">
              {form.isActive ? "(can show on Think)" : "(kept, but never shown)"}
            </span>
          </span>
        </label>
      </EditorFooter>
    </EditorCard>
  );
}
