import { ThinkPrompt } from "@/types/think";

/** The Today's Prompt form's editable state. */
export interface ThinkPromptFormState {
  id: number | null;
  text: string;
  /** YYYY-MM-DD, or "" for the daily rotation. */
  scheduledFor: string;
  isActive: boolean;
  /** A song id, or "" for no song. */
  musicId: string;
}

export const emptyThinkPromptForm: ThinkPromptFormState = {
  id: null,
  text: "",
  scheduledFor: "",
  isActive: true,
  musicId: "",
};

/** The form state for editing an existing prompt. */
export const promptToForm = (prompt: ThinkPrompt): ThinkPromptFormState => ({
  id: prompt.id,
  text: prompt.text,
  scheduledFor: prompt.scheduledFor ?? "",
  isActive: prompt.isActive,
  musicId: prompt.musicId ? String(prompt.musicId) : "",
});

/**
 * Splits the prompts into upcoming scheduled ones (soonest first), the
 * undated rotation, and past scheduled ones (latest first).
 */
export const groupPrompts = (prompts: ThinkPrompt[], today: string) => {
  // Dates are YYYY-MM-DD, so string comparison is date order.
  const upcoming = prompts
    .filter((p) => p.scheduledFor && p.scheduledFor >= today)
    .sort((a, b) => a.scheduledFor!.localeCompare(b.scheduledFor!));
  const rotation = prompts.filter((p) => !p.scheduledFor);
  const past = prompts
    .filter((p) => p.scheduledFor && p.scheduledFor < today)
    .sort((a, b) => b.scheduledFor!.localeCompare(a.scheduledFor!));
  return { upcoming, rotation, past };
};
