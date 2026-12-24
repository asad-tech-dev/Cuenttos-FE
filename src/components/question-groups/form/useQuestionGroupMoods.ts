"use client";

import { useEffect, useState } from "react";
import { fetchMoods } from "@/lib/api/mood";
import { Mood } from "@/types/mood";

/** Loads the moods a question group can be tagged with, with retry. */
export function useQuestionGroupMoods() {
  const [moods, setMoods] = useState<Mood[]>([]);
  const [moodsLoading, setMoodsLoading] = useState(true);
  const [moodsError, setMoodsError] = useState<string | null>(null);

  const loadMoods = async () => {
    try {
      setMoodsLoading(true);
      setMoodsError(null);
      const data = await fetchMoods();
      setMoods(data ?? []);
    } catch (err) {
      console.error("Failed to load moods:", err);
      setMoodsError("Could not load moods. Please try again.");
    } finally {
      setMoodsLoading(false);
    }
  };

  useEffect(() => {
    loadMoods();
  }, []);

  return { moods, moodsLoading, moodsError, loadMoods };
}
