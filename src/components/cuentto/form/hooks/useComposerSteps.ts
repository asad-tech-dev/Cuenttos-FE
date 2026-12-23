import { Dispatch, SetStateAction, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UseFormClearErrors,
  UseFormGetValues,
  UseFormTrigger,
} from "react-hook-form";
import { getCurrentUserId, isAuthenticated } from "@/lib/api/auth";
import { saveCuenttoDraft } from "@/lib/cuenttoDraft";
import { saveLocalDraft } from "@/lib/localDrafts";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";

interface UseComposerStepsOptions {
  isEdit: boolean;
  draftKey: string | null;
  localDraftId?: string;
  trigger: UseFormTrigger<CuenttoCreateData>;
  getValues: UseFormGetValues<CuenttoCreateData>;
  clearErrors: UseFormClearErrors<CuenttoCreateData>;
  setStep: Dispatch<SetStateAction<number>>;
  askGuestToSignUp: (data: CuenttoCreateData) => void;
}

/**
 * Moving through the composer: Next on the writing step (asking for a
 * missing title), Next/Share on the Emotions step, and "Save as draft".
 */
export function useComposerSteps({
  isEdit,
  draftKey,
  localDraftId,
  trigger,
  getValues,
  clearErrors,
  setStep,
  askGuestToSignUp,
}: UseComposerStepsOptions) {
  const router = useRouter();

  const goToEmotionStep = () => {
    if (!isEdit && !isAuthenticated()) {
      saveCuenttoDraft(draftKey, getValues());
    }
    setStep(2);
  };
  // Writers can skip the title line while writing; if it's still empty at
  // Next, a pop-up asks for it instead of an error at the top of the page.
  const [titlePromptOpen, setTitlePromptOpen] = useState(false);
  const handleFirstStep = async () => {
    const isBodyValid = await trigger(["duration", "description"]);
    const title = getValues("title") ?? "";
    if (!isBodyValid) {
      // A title that's there but too long still shows its own error.
      if (title.trim()) await trigger("title");
      return;
    }
    if (!title.trim()) {
      clearErrors("title");
      setTitlePromptOpen(true);
      return;
    }
    if (await trigger("title")) goToEmotionStep();
  };
  const handleNextStep = async () => {
    const isMoodValid = await trigger(["moodId"]);
    if (isMoodValid) {
      if (!isEdit && !isAuthenticated()) {
        // Unregistered user clicking Share on the emotion step: save their
        // story and selected emotion, then invite them to create an account.
        askGuestToSignUp(getValues());
        return;
      }
      setStep(3);
    }
  };
  const [savingDraft, setSavingDraft] = useState(false);
  // Guests writing from a shared prompt have no account to keep a draft in,
  // so they never see "Save as draft". Both places that mount this form
  // (create page, edit page) render it client-side only after their own auth
  // check, so reading the token once here is hydration-safe and flicker-free.
  const [canSaveDraft] = useState(() => isAuthenticated());
  const handleSaveAsDraft = () => {
    const userId = getCurrentUserId();
    if (userId == null) return;
    setSavingDraft(true);
    try {
      saveLocalDraft(userId, getValues(), localDraftId);
      router.push("/write");
    } finally {
      setSavingDraft(false);
    }
  };

  return {
    titlePromptOpen,
    setTitlePromptOpen,
    handleFirstStep,
    handleNextStep,
    canSaveDraft,
    savingDraft,
    handleSaveAsDraft,
  };
}
