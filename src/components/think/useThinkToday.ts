"use client";

import { useEffect, useRef, useState } from "react";
import { fetchActiveQuestionGroups } from "@/lib/api/questionGroup";
import { fetchThinkToday } from "@/lib/api/think";
import { QuestionGroup } from "@/types/questionGroup";
import { Challenge, TodaysPrompt } from "@/types/think";
import { firstValidQuestion } from "@/lib/questionPrompt";
import { localDateKey } from "@/lib/thinkPrompt";
import { useLocalDayChange } from "@/hooks/useLocalDayChange";

interface ThinkTodayState {
  groups: QuestionGroup[];
  loading: boolean;
  error: string | null;
  serverPrompt: TodaysPrompt | null;
  challenge: Challenge | null;
  thinkResolved: boolean;
  today: string;
}

/**
 * Loads the Think page's data — the active question groups plus today's
 * prompt and challenge — and reloads the prompt when the local day changes.
 */
export function useThinkToday(): ThinkTodayState {
  const [groups, setGroups] = useState<QuestionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [serverPrompt, setServerPrompt] = useState<TodaysPrompt | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  // Distinguishes "the backend said there is no challenge" (hide the section)
  // from "we never heard back" (keep showing the default card).
  const [thinkResolved, setThinkResolved] = useState(false);
  // The viewer's local day. Today's Prompt changes at their own midnight, so
  // a page left open across it reloads the prompt (see useLocalDayChange).
  const [today, setToday] = useState(() => localDateKey());
  // Numbers each Think request, so a slow older response never overwrites a
  // newer day's prompt.
  const thinkRequest = useRef(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        // Settled, not all: the mood grid must still render if the Think
        // endpoint is unavailable, and vice versa.
        const request = ++thinkRequest.current;
        const [activeResult, todayResult] = await Promise.allSettled([
          fetchActiveQuestionGroups(),
          fetchThinkToday(),
        ]);
        if (cancelled) return;

        if (activeResult.status === "fulfilled") {
          setGroups(
            activeResult.value.filter((g) => firstValidQuestion(g.questions)),
          );
        } else {
          throw activeResult.reason;
        }

        if (request !== thinkRequest.current) {
          // A newer day's prompt was already requested; it wins.
        } else if (todayResult.status === "fulfilled") {
          setServerPrompt(todayResult.value.prompt);
          setChallenge(todayResult.value.challenge);
          setThinkResolved(true);
        } else {
          // Non-fatal: both sections have their own fallback below.
          console.error(todayResult.reason);
        }
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        setError("Couldn't load today's prompts. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // A new local day while the page is open: quietly fetch that day's prompt
  // (and challenge). Until it arrives — or if it can't — the current one
  // stays up rather than the card flashing empty.
  useLocalDayChange((dateKey) => {
    setToday(dateKey);
    const request = ++thinkRequest.current;
    fetchThinkToday()
      .then((result) => {
        if (request !== thinkRequest.current) return;
        setServerPrompt(result.prompt);
        setChallenge(result.challenge);
        setThinkResolved(true);
      })
      .catch((err) => console.error(err));
  });

  return {
    groups,
    loading,
    error,
    serverPrompt,
    challenge,
    thinkResolved,
    today,
  };
}
