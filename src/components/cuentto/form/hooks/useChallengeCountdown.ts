import { useEffect, useState } from "react";
import { fetchThinkToday } from "@/lib/api/think";
import { ChallengeInfo } from "../cuenttoFormTypes";
import {
  CHALLENGE_DURATION_SECONDS,
  DEFAULT_CHALLENGE_INFO,
} from "../cuenttoFormUtils";

/**
 * The live countdown and instructions for a challenge opened from /think.
 * Both params are null in edit mode, where no challenge applies.
 */
export function useChallengeCountdown(
  challengeParam: string | null,
  durationParam: string | null,
) {
  const isChallenge = Boolean(challengeParam);

  // When the writer arrives from /think, the challenge's real length is carried
  // in the URL (?duration=<seconds>), so the countdown renders the correct
  // value on the very first paint — no flash of the 5:00 default and no wait.
  const parsedDuration = durationParam ? Number(durationParam) : NaN;
  const hasValidDuration = Number.isFinite(parsedDuration) && parsedDuration > 0;
  // ?duration=none marks a challenge with no time limit: instructions only,
  // no countdown.
  const isUntimedParam = durationParam === "none";
  const [challengeUntimed, setChallengeUntimed] = useState(isUntimedParam);
  const initialDuration = hasValidDuration
    ? parsedDuration
    : CHALLENGE_DURATION_SECONDS;

  const [challengeDuration, setChallengeDuration] = useState(initialDuration);
  const [challengeSecondsLeft, setChallengeSecondsLeft] =
    useState(initialDuration);
  // The timer value is authoritative once we know it up-front (the duration
  // param, or the fixed 5min legacy sprint) or the fallback fetch has resolved.
  // Until then we render a neutral placeholder instead of a wrong number.
  const [challengeReady, setChallengeReady] = useState(
    () => hasValidDuration || isUntimedParam || challengeParam === "5min",
  );

  // The challenge's instructions, shown in full above the editor while
  // writing (the Think card is only a preview).
  const [challengeInfo, setChallengeInfo] = useState<ChallengeInfo | null>(
    () => (challengeParam === "5min" ? DEFAULT_CHALLENGE_INFO : null),
  );
  const [challengeInfoDismissed, setChallengeInfoDismissed] = useState(false);

  // /api/think/today returns the challenge on display (the one just clicked);
  // a normal writer can't hit the admin route. It supplies the instructions,
  // and the duration for a ?challenge=<id> link that didn't carry it (older
  // shares/bookmarks). If it stopped being live in between, the defaults
  // stand rather than erroring.
  useEffect(() => {
    if (!challengeParam || challengeParam === "5min") return;
    let cancelled = false;
    (async () => {
      try {
        const { challenge } = await fetchThinkToday();
        if (cancelled) return;
        if (challenge && String(challenge.id) === challengeParam) {
          setChallengeInfo({
            title: challenge.title,
            description: challenge.description,
          });
          if (!hasValidDuration && !isUntimedParam) {
            if (challenge.durationSeconds == null) setChallengeUntimed(true);
            else setChallengeDuration(challenge.durationSeconds);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setChallengeReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [challengeParam, hasValidDuration, isUntimedParam]);

  // Keep the remaining time in step with the resolved duration.
  useEffect(() => {
    setChallengeSecondsLeft(challengeDuration);
  }, [challengeDuration]);

  // Tick only once the duration is known, so the countdown always starts from
  // the correct full length.
  useEffect(() => {
    if (!isChallenge || !challengeReady || challengeUntimed) return;
    const interval = setInterval(() => {
      setChallengeSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isChallenge, challengeReady, challengeUntimed]);

  const dismissChallengeInfo = () => setChallengeInfoDismissed(true);

  return {
    isChallenge,
    challengeUntimed,
    challengeReady,
    challengeSecondsLeft,
    challengeInfo,
    challengeInfoDismissed,
    dismissChallengeInfo,
  };
}
