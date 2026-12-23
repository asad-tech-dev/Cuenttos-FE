"use client";

import MoodPill from "@/components/cuentto/MoodPill";
import { Mood } from "@/types/mood";
import { MoodSelection } from "./thinkUtils";

interface ThinkMoodFilterProps {
  moods: Mood[];
  selectedMoodId: MoodSelection;
  onSelect: (moodId: MoodSelection) => void;
}

/** "Explore by Mood" pill row: a "Top" pill, then one pill per mood. */
export default function ThinkMoodFilter({
  moods,
  selectedMoodId,
  onSelect,
}: ThinkMoodFilterProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-dark-gray text-[12px] font-semibold tracking-[0.12em] uppercase">
        Explore by Mood
      </p>
      <div className="flex flex-row items-center gap-2 overflow-x-auto md:flex-wrap md:overflow-visible pb-1">
        <MoodPill
          selected={selectedMoodId === "all"}
          aria-pressed={selectedMoodId === "all"}
          onClick={() => onSelect("all")}
        >
          <span>
            <span aria-hidden>✨</span> Top
          </span>
        </MoodPill>
        {moods.map((mood) => (
          <MoodPill
            key={mood.id}
            mood={mood}
            selected={selectedMoodId === mood.id}
            aria-pressed={selectedMoodId === mood.id}
            onClick={() => onSelect(mood.id)}
          />
        ))}
      </div>
    </div>
  );
}
