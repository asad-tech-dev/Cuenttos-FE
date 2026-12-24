"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  createChallenge,
  deleteChallenge,
  describeThinkApiError,
  fetchChallenges,
  toggleChallengeActive,
  updateChallenge,
} from "@/lib/api/think";
import { Challenge, ChallengeList } from "@/types/think";
import { useAdminListLoader } from "../shared/useAdminListLoader";
import { usePendingDelete } from "../shared/usePendingDelete";
import {
  ChallengeFormState,
  buildChallengePayload,
  challengeToForm,
  emptyChallengeForm,
} from "./challengeUtils";

/** State and actions behind the admin challenge list and its form. */
export function useChallengeManager() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [liveId, setLiveId] = useState<number | null>(null);
  const [form, setForm] = useState<ChallengeFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const applyList = useCallback((data: ChallengeList) => {
    setChallenges(data.challenges);
    setLiveId(data.liveChallengeId);
  }, []);

  const { loading, error, load } = useAdminListLoader(
    fetchChallenges,
    applyList,
    "Couldn't load challenges.",
  );

  const { pendingDelete, setPendingDelete, deleting, confirmDelete } =
    usePendingDelete<Challenge>({
      remove: deleteChallenge,
      successMessage: "Challenge deleted",
      errorFallback: "Couldn't delete that challenge.",
      onDeleted: load,
    });

  const startCreate = () => setForm({ ...emptyChallengeForm });
  const startEdit = (challenge: Challenge) => setForm(challengeToForm(challenge));

  const handleSave = async () => {
    if (!form || saving) return;
    const result = buildChallengePayload(form);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    const { payload } = result;

    setSaving(true);
    try {
      if (form.id === null) {
        await createChallenge(payload);
        toast.success("Challenge created and set as the active challenge");
      } else {
        await updateChallenge(form.id, payload);
        toast.success("Challenge updated");
      }
      setForm(null);
      await load();
    } catch (err) {
      console.error(err);
      toast.error(describeThinkApiError(err, "Couldn't save that challenge."));
    } finally {
      setSaving(false);
    }
  };

  /**
   * Optimistic, and deliberately does NOT re-fetch the list.
   *
   * The switch moves on click; the request only confirms it. Re-fetching used
   * to put the whole section back into its loading state, so every toggle
   * flashed the list away and back and the panel jumped as the skeleton
   * heights differed from the cards. The response carries the recomputed
   * `liveChallengeId`, which was the only thing the re-fetch was needed for.
   */
  const handleToggle = async (challenge: Challenge, next: boolean) => {
    if (togglingId !== null) return;

    const previousChallenges = challenges;
    const previousLiveId = liveId;

    // Only one challenge can be active: turning one on switches the rest off
    // (the backend does the same in one transaction).
    const applyToggle = (list: Challenge[], updated: Challenge) =>
      list.map((item) =>
        item.id === updated.id
          ? updated
          : next
            ? { ...item, isActive: false }
            : item,
      );

    setTogglingId(challenge.id);
    setChallenges((list) => applyToggle(list, { ...challenge, isActive: next }));

    try {
      const result = await toggleChallengeActive(challenge.id, next);
      setChallenges((list) => applyToggle(list, result.challenge));
      setLiveId(result.liveChallengeId);
    } catch (err) {
      console.error(err);
      setChallenges(previousChallenges);
      setLiveId(previousLiveId);
      toast.error(describeThinkApiError(err, "Couldn't update that challenge."));
    } finally {
      setTogglingId(null);
    }
  };

  return {
    challenges,
    liveId,
    loading,
    error,
    load,
    form,
    setForm,
    saving,
    togglingId,
    pendingDelete,
    setPendingDelete,
    deleting,
    startCreate,
    startEdit,
    handleSave,
    handleToggle,
    confirmDelete,
  };
}
