"use client";

import withAuth from "@/components/auth/withAuth";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { firstValidQuestion } from "@/lib/questionPrompt";
import ThinkHeader from "@/components/think/ThinkHeader";
import TodaysPromptCard from "@/components/think/TodaysPromptCard";
import ChallengeCard from "@/components/think/ChallengeCard";
import ThinkMoodFilter from "@/components/think/ThinkMoodFilter";
import PromptGrid from "@/components/think/PromptGrid";
import { useSharerSlug } from "@/components/think/useSharerSlug";
import { useThinkToday } from "@/components/think/useThinkToday";
import { usePromptSong } from "@/components/think/usePromptSong";
import { usePromptSharing } from "@/components/think/usePromptSharing";
import {
  MoodSelection,
  challengeHref,
  collectMoods,
  dailyIndex,
  dailyPromptHref,
  promptGroupHref,
  todaysPromptText,
} from "@/components/think/thinkUtils";

function ThinkPage() {
  const router = useRouter();
  const [selectedMoodId, setSelectedMoodId] = useState<MoodSelection>("all");
  const sharerSlug = useSharerSlug();
  const {
    groups,
    loading,
    error,
    serverPrompt,
    challenge,
    thinkResolved,
    today,
  } = useThinkToday();

  const moods = useMemo(() => collectMoods(groups), [groups]);

  // An admin-written prompt for today, resolved server-side, always wins; it
  // has no question group behind it.
  const writtenPrompt = serverPrompt?.thinkPrompt ?? null;

  const promptSong = usePromptSong(writtenPrompt?.musicId ?? null);

  const dailyGroup = useMemo(() => {
    if (writtenPrompt) return null;
    // Otherwise the server's automatic question pick.
    if (serverPrompt?.questionGroup) return serverPrompt.questionGroup;
    if (!groups.length) return null;
    // Same local day the server resolves against when it's reachable.
    return groups[dailyIndex(today, groups.length)];
  }, [writtenPrompt, serverPrompt, groups, today]);

  // The API names today's question outright; firstValidQuestion stays as the
  // fallback for the offline path, where dailyGroup came from the client-side
  // pick rather than the server.
  const dailyQuestion =
    serverPrompt?.question ??
    (dailyGroup ? firstValidQuestion(dailyGroup.questions) : null);
  const dailyText = todaysPromptText(writtenPrompt, dailyQuestion);

  const gridGroups = useMemo(
    () =>
      selectedMoodId === "all"
        ? groups
        : groups.filter((g) => g.mood?.id === selectedMoodId),
    [groups, selectedMoodId],
  );

  // Unlike /write's "random prompt" entry into /mindfulness, a prompt picked
  // here is a specific choice — it goes straight to Create Cuentto with that
  // prompt shown at the top, matching the mobile app's behavior.
  const openPrompt = (groupId: number) => {
    router.push(promptGroupHref(groupId));
  };

  const { copyPromptLink, sharePrompt } = usePromptSharing(sharerSlug);

  return (
    <div className="flex flex-col gap-8 px-4 sm:px-6 md:px-[60px] lg:px-[90px] py-2">
      <ThinkHeader />

      {loading ? (
        <div className="flex flex-col gap-4">
          <div className="h-[180px] w-full rounded-[24px] bg-gray-6 animate-pulse" />
          <div className="h-[80px] w-full rounded-[16px] bg-gray-6 animate-pulse" />
        </div>
      ) : error ? (
        <p className="text-[14px] text-dark-red">{error}</p>
      ) : (
        <>
          {(writtenPrompt || (dailyGroup && dailyQuestion)) && (
            <TodaysPromptCard
              text={dailyText}
              song={writtenPrompt ? promptSong : null}
              onStartWriting={() =>
                writtenPrompt
                  ? router.push(dailyPromptHref(writtenPrompt.slug))
                  : dailyGroup && openPrompt(dailyGroup.id)
              }
              onShare={() =>
                writtenPrompt
                  ? copyPromptLink(writtenPrompt.shareLink)
                  : dailyGroup && sharePrompt(dailyGroup)
              }
            />
          )}

          {/* Hidden only once the backend has confirmed there is no challenge
              on display; an unreachable backend keeps the default card. */}
          {(!thinkResolved || challenge) && (
            <ChallengeCard
              challenge={challenge}
              onGo={() => router.push(challengeHref(challenge))}
            />
          )}

          {moods.length > 0 && (
            <ThinkMoodFilter
              moods={moods}
              selectedMoodId={selectedMoodId}
              onSelect={setSelectedMoodId}
            />
          )}

          {gridGroups.length > 0 && (
            <PromptGrid
              groups={gridGroups}
              selectedMoodId={selectedMoodId}
              onShare={sharePrompt}
              onOpen={openPrompt}
            />
          )}

          {!loading && !error && groups.length === 0 && (
            <p className="text-[14px] text-gray">
              No prompts are available right now — check back soon.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default withAuth(ThinkPage);
