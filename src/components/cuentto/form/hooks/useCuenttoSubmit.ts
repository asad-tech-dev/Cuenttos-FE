import { Dispatch, SetStateAction, useState } from "react";
import axios from "axios";
import { PublishAudience } from "@/components/cuentto/PublishCuenttoDialog";
import { createCuentto, updateCuentto } from "@/lib/api/cuentto";
import { getCurrentUserId, isAuthenticated } from "@/lib/api/auth";
import { clearCuenttoDraft } from "@/lib/cuenttoDraft";
import { deleteLocalDraft } from "@/lib/localDrafts";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";

interface UseCuenttoSubmitOptions {
  isEdit: boolean;
  cuenttoId?: number;
  localDraftId?: string;
  draftKey: string | null;
  canShare: boolean;
  askGuestToSignUp: (data: CuenttoCreateData) => void;
  setStep: Dispatch<SetStateAction<number>>;
}

/**
 * Publishes a new Cuentto or saves an edited one, then opens the
 * "published"/"updated" dialog.
 */
export function useCuenttoSubmit({
  isEdit,
  cuenttoId,
  localDraftId,
  draftKey,
  canShare,
  askGuestToSignUp,
  setStep,
}: UseCuenttoSubmitOptions) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [publishedAudience, setPublishedAudience] =
    useState<PublishAudience>("public");

  const onSubmit = async (data: CuenttoCreateData) => {
    // Nothing to share with (every option deselected): the Share button is
    // disabled, and this also stops Enter or any other submit path.
    if (!canShare) return;

    // A guest writing from a shared prompt link can fill out the whole form
    // — login is only required at Publish. Save what they've written so it
    // survives the login/register round trip, and send them there instead
    // of letting the API call 401.
    if (!isEdit && !isAuthenticated()) {
      askGuestToSignUp(data);
      return;
    }

    const { musicId, ...rest } = data;

    try {
      setLoading(true);
      setError(null);
      if (isEdit && cuenttoId != null) {
        await updateCuentto(cuenttoId, {
          title: rest.title,
          description: rest.description,
          duration: rest.duration,
          moodId: rest.moodId,
          ...(musicId ? { musicId } : {}),
          isPublic: rest.isPublic ?? false,
          isSelfShared: rest.isSelfShared ?? false,
          groupIds: rest.groupIds ?? [],
        });
      } else {
        const payload: CuenttoCreateData = musicId
          ? { ...rest, musicId }
          : rest;
        await createCuentto(payload);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            (isEdit
              ? "Cuentto update failed. Please try again."
              : "Cuentto creation failed. Please try again."),
        );
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      return;
    } finally {
      setLoading(false);
    }
    if (localDraftId) {
      const userId = getCurrentUserId();
      if (userId != null) deleteLocalDraft(userId, localDraftId);
    }
    clearCuenttoDraft(draftKey);
    setStep(1);
    setPublishedAudience(
      rest.isSelfShared ? "private" : rest.isPublic ? "public" : "circles",
    );
    setTimeout(() => {
      setOpenDialog(true);
    }, 500);
  };

  return {
    loading,
    error,
    openDialog,
    setOpenDialog,
    publishedAudience,
    onSubmit,
  };
}
