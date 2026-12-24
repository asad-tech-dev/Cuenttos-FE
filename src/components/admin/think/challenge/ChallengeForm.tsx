"use client";

import { TimerOff, Zap } from "lucide-react";
import { Challenge } from "@/types/think";
import FormField from "@/components/common/FormField";
import Toggle from "@/components/common/Toggle";
import EditorCard from "../shared/EditorCard";
import EditorFooter from "../shared/EditorFooter";
import { AddFieldButton, RemovableField } from "./OptionalFieldControls";
import {
  ChallengeFormState,
  MAX_MINUTES,
  MIN_MINUTES,
} from "./challengeUtils";

interface ChallengeFormProps {
  form: ChallengeFormState;
  /** The saved challenges, to tell whether turning this one on is a change. */
  challenges: Challenge[];
  saving: boolean;
  onChange: (form: ChallengeFormState) => void;
  onCancel: () => void;
  onSave: () => void;
}

/** The create/edit form for a challenge. */
export default function ChallengeForm({
  form,
  challenges,
  saving,
  onChange,
  onCancel,
  onSave,
}: ChallengeFormProps) {
  const update = (patch: Partial<ChallengeFormState>) =>
    onChange({ ...form, ...patch });

  return (
    <EditorCard
      icon={Zap}
      title={form.id === null ? "New challenge" : "Edit challenge"}
    >
      <FormField
        label="Title"
        id="challenge-title"
        value={form.title}
        onChange={(e) => update({ title: e.target.value })}
        placeholder="5-min sprint"
      />

      <FormField
        as="textarea"
        label="Description"
        id="challenge-description"
        value={form.description}
        onChange={(e) => update({ description: e.target.value })}
        placeholder="Write without stopping. Don't edit. Just flow."
      />

      {(form.timed || form.hasStart || form.hasEnd) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {form.timed && (
            <RemovableField
              label="time limit"
              onRemove={() => update({ timed: false })}
            >
              <FormField
                label="Writing time"
                id="challenge-minutes"
                type="number"
                min={MIN_MINUTES}
                max={MAX_MINUTES}
                value={form.minutes}
                onChange={(e) => update({ minutes: e.target.value })}
                hint={`Countdown the writer sees (${MIN_MINUTES}–${MAX_MINUTES} min).`}
              />
            </RemovableField>
          )}
          {form.hasStart && (
            <RemovableField
              label="start date"
              onRemove={() => update({ hasStart: false, startsAt: "" })}
            >
              <FormField
                label="Show from"
                id="challenge-starts-at"
                optional
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => update({ startsAt: e.target.value })}
                hint="Each viewer's local time. Empty = as soon as it's active."
              />
            </RemovableField>
          )}
          {form.hasEnd && (
            <RemovableField
              label="end date"
              onRemove={() => update({ hasEnd: false, endsAt: "" })}
            >
              <FormField
                label="Show until"
                id="challenge-ends-at"
                optional
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => update({ endsAt: e.target.value })}
                hint="Each viewer's local time. Empty = until you deactivate it."
              />
            </RemovableField>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {!form.timed && (
          <p className="flex items-center gap-2 text-[13px] text-gray">
            <TimerOff size={14} className="shrink-0 text-violet" />
            No time limit: writers see the instructions but no countdown.
          </p>
        )}
        {(!form.timed || !form.hasStart || !form.hasEnd) && (
          <div className="flex flex-wrap items-center gap-2">
            {!form.timed && (
              <AddFieldButton
                label="Time limit"
                onClick={() => update({ timed: true })}
              />
            )}
            {!form.hasStart && (
              <AddFieldButton
                label="Show from"
                onClick={() => update({ hasStart: true })}
              />
            )}
            {!form.hasEnd && (
              <AddFieldButton
                label="Show until"
                onClick={() => update({ hasEnd: true })}
              />
            )}
          </div>
        )}
      </div>

      <EditorFooter
        saving={saving}
        saveDisabled={saving}
        onCancel={onCancel}
        onSave={onSave}
      >
        {form.id === null ? (
          // A new challenge always becomes the active one.
          <p className="flex items-center gap-2 text-[13px] text-gray">
            <Zap size={14} className="shrink-0 text-violet" />
            Saving makes this the active challenge and switches the others
            off.
          </p>
        ) : (
          <label className="flex items-center gap-2.5">
            <Toggle
              checked={form.isActive}
              onChange={(next) => update({ isActive: next })}
              size="sm"
              ariaLabel="Active"
            />
            <span className="text-[13px] font-medium text-subtle-black">
              Active
              {form.isActive &&
                !challenges.find((c) => c.id === form.id)?.isActive && (
                  <span className="ml-1.5 font-normal text-gray">
                    (switches the others off)
                  </span>
                )}
            </span>
          </label>
        )}
      </EditorFooter>
    </EditorCard>
  );
}
