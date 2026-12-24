import { Challenge, ChallengeInput } from "@/types/think";

// Mirrors the API's bounds so the form rejects before the request does.
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 60;

// <input type="datetime-local"> speaks wall-clock time with no zone, and
// that's exactly what's saved: "Nov 20, 00:00" opens at midnight on the 20th
// in each viewer's own timezone (Berlin, Karachi, Puerto Rico…), like a
// scheduled Today's Prompt -- not at the admin's midnight for everyone.
//
// Reading back: a viewer-local value arrives without an offset, which Date
// parses as local time, so the same wall-clock comes back. A challenge saved
// before this is a fixed instant (with an offset) and shows in the admin's
// own time; saving it from the form makes it viewer-local.
const toLocalInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const fromLocalInput = (value: string) => value || null;

/** The challenge form's editable state. */
export interface ChallengeFormState {
  id: number | null;
  title: string;
  description: string;
  /** false = no time limit (the composer shows no countdown). */
  timed: boolean;
  minutes: string;
  /** Whether the optional Show from / Show until fields are in the form. */
  hasStart: boolean;
  startsAt: string;
  hasEnd: boolean;
  endsAt: string;
  isActive: boolean;
}

// A new challenge starts with a 5-minute timer (as before) and shows the
// optional Show from / Show until fields (left empty = no bound); each can be
// removed or added back in the form.
export const emptyChallengeForm: ChallengeFormState = {
  id: null,
  title: "",
  description: "",
  timed: true,
  minutes: "5",
  hasStart: true,
  startsAt: "",
  hasEnd: true,
  endsAt: "",
  isActive: true,
};

/** The form state for editing an existing challenge. */
export const challengeToForm = (challenge: Challenge): ChallengeFormState => ({
  id: challenge.id,
  title: challenge.title,
  description: challenge.description,
  timed: challenge.durationSeconds != null,
  minutes:
    challenge.durationSeconds != null
      ? String(Math.round(challenge.durationSeconds / 60))
      : emptyChallengeForm.minutes,
  hasStart: Boolean(challenge.startsAt),
  startsAt: toLocalInput(challenge.startsAt),
  hasEnd: Boolean(challenge.endsAt),
  endsAt: toLocalInput(challenge.endsAt),
  isActive: challenge.isActive,
});

/**
 * Validates the form and builds the API payload, or returns the message to
 * show when the form can't be saved yet.
 */
export const buildChallengePayload = (
  form: ChallengeFormState,
): { payload: ChallengeInput } | { error: string } => {
  const minutes = Number(form.minutes);

  if (!form.title.trim() || !form.description.trim()) {
    return { error: "Title and description are both required." };
  }
  if (
    form.timed &&
    (!Number.isFinite(minutes) || minutes < MIN_MINUTES || minutes > MAX_MINUTES)
  ) {
    return {
      error: `Writing time must be between ${MIN_MINUTES} and ${MAX_MINUTES} minutes, or remove it for no time limit.`,
    };
  }
  const startsAt = form.hasStart ? form.startsAt : "";
  const endsAt = form.hasEnd ? form.endsAt : "";
  if (startsAt && endsAt && endsAt <= startsAt) {
    return { error: "The end of the window must be after its start." };
  }

  return {
    payload: {
      title: form.title.trim(),
      description: form.description.trim(),
      // null = no time limit; removed date fields are saved as "no bound".
      durationSeconds: form.timed ? Math.round(minutes * 60) : null,
      startsAt: fromLocalInput(startsAt),
      endsAt: fromLocalInput(endsAt),
      isActive: form.isActive,
    },
  };
};

/** The duration chip text on a challenge card. */
export const formatDuration = (durationSeconds: number | null) =>
  durationSeconds == null
    ? "No time limit"
    : `${Math.round(durationSeconds / 60)} min write`;

/** When a challenge shows on Think, in words. */
export const describeWindow = (challenge: Challenge) => {
  const start = challenge.startsAt
    ? new Date(challenge.startsAt).toLocaleString()
    : null;
  const end = challenge.endsAt
    ? new Date(challenge.endsAt).toLocaleString()
    : null;
  if (!start && !end) return "Always, while active";
  // Viewer-local windows say so; ones saved before read exactly as they did.
  const zone = challenge.viewerLocalTime ? " · each viewer's local time" : "";
  if (start && !end) return `From ${start}${zone}`;
  if (!start && end) return `Until ${end}${zone}`;
  return `${start} → ${end}${zone}`;
};

/**
 * Why an active challenge isn't on Think right now, if it isn't: its window
 * hasn't opened yet, or has already closed.
 */
export const offThinkReason = (challenge: Challenge, now = Date.now()) => {
  if (!challenge.isActive) return null;
  if (challenge.startsAt && new Date(challenge.startsAt).getTime() > now) {
    return `Scheduled · shows from ${new Date(challenge.startsAt).toLocaleString()}`;
  }
  if (challenge.endsAt && new Date(challenge.endsAt).getTime() <= now) {
    return "Window ended · not shown on Think";
  }
  return null;
};
