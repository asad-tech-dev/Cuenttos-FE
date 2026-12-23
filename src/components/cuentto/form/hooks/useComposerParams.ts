import { useSearchParams } from "next/navigation";
import { promptDraftKey } from "@/lib/cuenttoDraft";

/**
 * Reads the composer's URL params. Prompt and challenge params only apply
 * when creating, never in edit mode.
 */
export function useComposerParams(isEdit: boolean) {
  const searchParams = useSearchParams();
  const promptGroupId = !isEdit ? searchParams.get("promptGroupId") : null;
  // An admin-written Today's Prompt (by share slug) instead of a question.
  const dailyPromptSlug = !isEdit ? searchParams.get("dailyPrompt") : null;
  const draftKey = promptDraftKey(promptGroupId, dailyPromptSlug);
  // Writing from a prompt picked on Think (a mood prompt or Today's Prompt):
  // its song can't be removed and its name doesn't open the music library.
  const isPromptFlow = !!(promptGroupId || dailyPromptSlug);
  const stepParam = searchParams.get("step");
  // A challenge on /think opens straight into Create Cuentto with a live
  // countdown. `?challenge=<id>` is the admin-managed form; `?challenge=5min`
  // is the original literal, still honoured so links already shared or
  // bookmarked keep working.
  const challengeParam = isEdit ? null : searchParams.get("challenge");
  const durationParam = isEdit ? null : searchParams.get("duration");

  return {
    promptGroupId,
    dailyPromptSlug,
    draftKey,
    isPromptFlow,
    stepParam,
    challengeParam,
    durationParam,
  };
}
