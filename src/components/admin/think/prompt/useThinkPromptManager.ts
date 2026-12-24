"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  createThinkPrompt,
  deleteThinkPrompt,
  describeThinkApiError,
  fetchThinkPrompts,
  updateThinkPrompt,
} from "@/lib/api/think";
import { ThinkPrompt, ThinkPromptInput, ThinkPromptList } from "@/types/think";
import { THINK_PROMPT_MAX_WORDS, countWords } from "@/lib/thinkPrompt";
import { useLocalDayChange } from "@/hooks/useLocalDayChange";
import { useAdminListLoader } from "../shared/useAdminListLoader";
import { usePendingDelete } from "../shared/usePendingDelete";
import { useMusicLibrary } from "../music/useMusicLibrary";
import { ThinkPromptFormState } from "./thinkPromptUtils";

/** State and actions behind the admin Today's Prompt list and its form. */
export function useThinkPromptManager() {
  const [prompts, setPrompts] = useState<ThinkPrompt[]>([]);
  const [today, setToday] = useState("");
  const [liveId, setLiveId] = useState<number | null>(null);
  const [maxWords, setMaxWords] = useState(THINK_PROMPT_MAX_WORDS);
  const [form, setForm] = useState<ThinkPromptFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const { musics, musicsLoaded, musicsFailed } = useMusicLibrary();

  const applyList = useCallback((data: ThinkPromptList) => {
    setPrompts(data.thinkPrompts);
    setToday(data.today);
    setLiveId(data.livePromptId);
    if (data.maxWords > 0) setMaxWords(data.maxWords);
  }, []);

  const { loading, error, load } = useAdminListLoader(
    fetchThinkPrompts,
    applyList,
    "Couldn't load Today's Prompts.",
  );

  // Past the admin's midnight, "Live on Think today", the Scheduled/Past
  // split and the earliest pickable date all move on a day; reload them.
  useLocalDayChange(() => {
    load();
  });

  const { pendingDelete, setPendingDelete, deleting, confirmDelete } =
    usePendingDelete<ThinkPrompt>({
      remove: deleteThinkPrompt,
      successMessage: "Prompt deleted",
      errorFallback: "Couldn't delete that prompt.",
      onDeleted: load,
    });

  const wordCount = form ? countWords(form.text) : 0;
  const overLimit = wordCount > maxWords;

  const handleSave = async () => {
    if (!form || saving) return;
    const text = form.text.trim();
    if (!text) {
      toast.error("Write the prompt first.");
      return;
    }
    if (overLimit) {
      toast.error(`Keep the prompt to ${maxWords} words or fewer.`);
      return;
    }

    const payload: ThinkPromptInput = {
      text,
      scheduledFor: form.scheduledFor || null,
      isActive: form.isActive,
      // Only once the songs have loaded, so a failed load can't clear one.
      ...(musicsLoaded && {
        musicId: form.musicId ? Number(form.musicId) : null,
      }),
    };

    setSaving(true);
    try {
      if (form.id === null) {
        await createThinkPrompt(payload);
        toast.success(
          payload.scheduledFor
            ? `Prompt scheduled for ${payload.scheduledFor}`
            : "Prompt added to the daily rotation",
        );
      } else {
        await updateThinkPrompt(form.id, payload);
        toast.success("Prompt updated");
      }
      setForm(null);
      await load();
    } catch (err) {
      console.error(err);
      toast.error(describeThinkApiError(err, "Couldn't save that prompt."));
    } finally {
      setSaving(false);
    }
  };

  // Optimistic: the switch moves on click, then a quiet refresh picks up
  // which prompt is live today, since switching one off can change it.
  const handleToggle = async (prompt: ThinkPrompt, next: boolean) => {
    if (togglingId !== null) return;
    const previous = prompts;
    setTogglingId(prompt.id);
    setPrompts((list) =>
      list.map((item) =>
        item.id === prompt.id ? { ...item, isActive: next } : item,
      ),
    );
    try {
      await updateThinkPrompt(prompt.id, { isActive: next });
      await load();
    } catch (err) {
      console.error(err);
      setPrompts(previous);
      toast.error(describeThinkApiError(err, "Couldn't update that prompt."));
    } finally {
      setTogglingId(null);
    }
  };

  return {
    prompts,
    today,
    liveId,
    maxWords,
    loading,
    error,
    load,
    form,
    setForm,
    saving,
    togglingId,
    musics,
    musicsLoaded,
    musicsFailed,
    pendingDelete,
    setPendingDelete,
    deleting,
    wordCount,
    overLimit,
    handleSave,
    handleToggle,
    confirmDelete,
  };
}
