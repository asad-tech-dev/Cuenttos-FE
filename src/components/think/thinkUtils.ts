import { Mood } from "@/types/mood";
import { Question, QuestionGroup } from "@/types/questionGroup";
import { Challenge, ThinkPrompt } from "@/types/think";

/** The mood filter's selection: one mood id, or every group ("Top"). */
export type MoodSelection = number | "all";

// Fallback pick, used only when the backend can't tell us what today's prompt
// is. Derives it deterministically from today's date — stable all day,
// different tomorrow — rather than randomizing per visit. The backend runs an
// identical implementation, so when nothing is scheduled the server-resolved
// prompt and this one agree and the handover is invisible.
export function dailyIndex(dateKey: string, length: number): number {
  if (length <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}

// What the Challenge card showed before it was admin-managed. Still rendered
// when /api/think/today can't be reached, so a backend blip degrades to the
// page's previous behaviour instead of a missing section.
export const DEFAULT_CHALLENGE = {
  title: "5-min sprint",
  description: "Write without stopping. Don't edit. Just flow.",
  href: "/cuentto/create?challenge=5min",
};

/** Every distinct mood across `groups`, ordered by id. */
export function collectMoods(groups: QuestionGroup[]): Mood[] {
  const byId = new Map<number, Mood>();
  groups.forEach((g) => {
    if (g.mood?.id != null) {
      byId.set(g.mood.id, {
        id: g.mood.id,
        title: g.mood.title ?? "",
        color: g.mood.color ?? "",
        accentColor: g.mood.accentColor,
        textColor: g.mood.textColor,
      });
    }
  });
  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
}

/** The text shown on the Today's Prompt card. */
export function todaysPromptText(
  writtenPrompt: ThinkPrompt | null,
  dailyQuestion: Question | null,
): string {
  return writtenPrompt
    ? writtenPrompt.text.trim()
    : dailyQuestion
      ? [dailyQuestion.text.trim(), dailyQuestion.description?.trim()]
          .filter(Boolean)
          .join(" ")
      : "";
}

/** Create Cuentto link for the challenge, or the default sprint without one. */
export function challengeHref(challenge: Challenge | null): string {
  return challenge
    ? `/cuentto/create?challenge=${challenge.id}&duration=${challenge.durationSeconds ?? "none"}&back=${encodeURIComponent("/think")}`
    : `${DEFAULT_CHALLENGE.href}&back=${encodeURIComponent("/think")}`;
}

/** Create Cuentto link that opens with the given question group's prompt. */
export function promptGroupHref(groupId: number): string {
  return `/cuentto/create?promptGroupId=${groupId}&back=${encodeURIComponent("/think")}`;
}

/** Create Cuentto link for an admin-written daily prompt. */
export function dailyPromptHref(slug: string): string {
  return `/cuentto/create?dailyPrompt=${encodeURIComponent(slug)}&back=${encodeURIComponent("/think")}`;
}
