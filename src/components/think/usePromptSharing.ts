"use client";

import { QuestionGroup } from "@/types/questionGroup";
import { buildPromptShareUrl, copyPendingText } from "@/lib/promptShareLink";
import { getCurrentUserId, getCurrentUsername } from "@/lib/api/auth";
import CustomToast from "@/components/toasts/CustomToast";

interface PromptSharing {
  /** Copies the share link for a prompt path, toasting the outcome. */
  copyPromptLink: (path: string) => Promise<void>;
  /** Copies the public link to a question group's prompt. */
  sharePrompt: (group: QuestionGroup) => Promise<void>;
}

/** Copy-to-clipboard share actions for Think prompts, signed by the sharer. */
export function usePromptSharing(sharerSlug: string | null): PromptSharing {
  // Copies a public, no-login-required link to this specific prompt
  // (/prompt/[slug]) — separate from openPrompt, which stays the
  // one-click "start writing now" fast path for the person already here.
  // Prefers the backend's ready-made shareLink; falls back to building the
  // path by hand from slug, then id, if an older backend response doesn't
  // have shareLink/slug yet — never produces a broken link.
  const sharePrompt = (group: QuestionGroup) =>
    copyPromptLink(group.shareLink || `/prompt/${group.slug || group.id}`);

  // A short /s/<code> link that records you as the sharer, so whoever signs
  // up from it can add you to a circle straight away — even if they edit the
  // link. Falls back to the prompt URL signed with `?from=<you>` if the short
  // link can't be made (see lib/promptShareLink, lib/referrer).
  const copyPromptLink = async (path: string) => {
    const url = buildPromptShareUrl({
      path,
      userId: getCurrentUserId(),
      sharer: sharerSlug ?? getCurrentUsername(),
      origin: window.location.origin,
    });
    try {
      await copyPendingText(url);
      CustomToast({ title: "Prompt link copied!" });
    } catch (error) {
      console.error(error);
      CustomToast({ title: "Couldn't copy the link. Please try again." });
    }
  };

  return { copyPromptLink, sharePrompt };
}
