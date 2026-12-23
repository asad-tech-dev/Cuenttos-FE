import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { fetchThinkPromptBySlug } from "@/lib/api/think";
import { fetchQuestionGroupById } from "@/lib/api/questionGroup";
import { firstValidQuestion } from "@/lib/questionPrompt";
import { WritingPrompt } from "../cuenttoFormTypes";

interface UseWritingPromptResult {
  prompt: WritingPrompt | null;
  promptMusicId: number | null;
  promptSongSettled: boolean;
  setPromptSongSettled: Dispatch<SetStateAction<boolean>>;
}

/**
 * Loads the prompt the writer picked on /think — a mood prompt
 * (?promptGroupId=) or an admin-written Today's Prompt (?dailyPrompt=) — and
 * the song attached to a Today's Prompt.
 */
export function useWritingPrompt(
  promptGroupId: string | null,
  dailyPromptSlug: string | null,
): UseWritingPromptResult {
  // A prompt picked on /think (?promptGroupId=) is shown at the top of the
  // writing step, matching the mobile app — it never applies in edit mode.
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  // The song an admin attached to the Today's Prompt being written from.
  const [promptMusicId, setPromptMusicId] = useState<number | null>(null);
  // False while a Today's Prompt song may still need to start playing; the
  // music library holds back its own loading until then (see useMusicLibrary).
  const [promptSongSettled, setPromptSongSettled] = useState(!dailyPromptSlug);

  useEffect(() => {
    if (!promptGroupId) return;
    let cancelled = false;
    (async () => {
      try {
        const group = await fetchQuestionGroupById(Number(promptGroupId));
        const question = firstValidQuestion(group.questions);
        if (!cancelled && question) {
          setPrompt({ groupTitle: group.title, question });
        }
      } catch (error) {
        console.log(error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [promptGroupId]);

  useEffect(() => {
    if (!dailyPromptSlug) return;
    let cancelled = false;
    (async () => {
      try {
        const thinkPrompt = await fetchThinkPromptBySlug(dailyPromptSlug);
        if (!cancelled && thinkPrompt?.text?.trim()) {
          setPrompt({
            groupTitle: "Today's Prompt",
            question: { text: thinkPrompt.text },
          });
          if (thinkPrompt.musicId) {
            setPromptMusicId(thinkPrompt.musicId);
            return;
          }
        }
        if (!cancelled) setPromptSongSettled(true);
      } catch (error) {
        console.log(error);
        if (!cancelled) setPromptSongSettled(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dailyPromptSlug]);

  return { prompt, promptMusicId, promptSongSettled, setPromptSongSettled };
}
