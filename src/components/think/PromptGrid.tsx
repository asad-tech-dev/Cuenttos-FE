"use client";

import { QuestionGroup } from "@/types/questionGroup";
import { validQuestions } from "@/lib/questionPrompt";
import { getMoodPalette } from "@/lib/moodPalette";
import PromptCard from "./PromptCard";
import { MoodSelection } from "./thinkUtils";

interface PromptGridProps {
  /** Groups already narrowed to the selected mood. */
  groups: QuestionGroup[];
  selectedMoodId: MoodSelection;
  onShare: (group: QuestionGroup) => void;
  onOpen: (groupId: number) => void;
}

/** The Think page's grid of mood prompts, one card per shown question. */
export default function PromptGrid({
  groups,
  selectedMoodId,
  onShare,
  onOpen,
}: PromptGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {groups.flatMap((group) => {
        // "Top" previews each group with its first answerable
        // question; a mood tab lists every one of them.
        const answerable = validQuestions(group.questions);
        const questions =
          selectedMoodId === "all" ? answerable.slice(0, 1) : answerable;
        if (questions.length === 0) return [];
        const palette = getMoodPalette(group.mood);
        // One card per shown question, each keeping the group's
        // title, mood color, and share / start-writing actions.
        return questions.map((question, index) => (
          <PromptCard
            key={`${group.id}-${question.id ?? index}`}
            title={group.title}
            questionText={question.text}
            palette={palette}
            onShare={() => onShare(group)}
            onOpen={() => onOpen(group.id)}
          />
        ));
      })}
    </div>
  );
}
