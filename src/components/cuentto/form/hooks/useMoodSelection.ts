import { useEffect, useState } from "react";
import { UseFormSetValue } from "react-hook-form";
import { fetchMoods } from "@/lib/api/mood";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Cuentto } from "@/types/cuentto";
import { Mood } from "@/types/mood";

/**
 * Loads the moods for the Emotions step and tracks the picked one, starting
 * from the mood saved on an edited Cuentto or a restored draft.
 */
export function useMoodSelection(
  initialData: Partial<Cuentto> | undefined,
  setValue: UseFormSetValue<CuenttoCreateData>,
) {
  const [moods, setMoods] = useState<Mood[]>([]);
  const [moodsLoading, setMoodsLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  useEffect(() => {
    const getMoods = async () => {
      try {
        setMoodsLoading(true);
        const data = await fetchMoods();
        setMoods(data ?? []);
      } catch (error) {
        console.log(error);
      } finally {
        setMoodsLoading(false);
      }
    };
    getMoods();
  }, []);

  useEffect(() => {
    if (!initialData || moods.length === 0) return;
    const targetId = initialData.moodId ?? initialData.mood?.id;
    const match =
      (targetId != null && moods.find((m) => m.id === targetId)) ||
      moods.find((m) => m.title === initialData.mood?.title);
    if (match) {
      setSelectedMood(match.title);
      setValue("moodId", match.id);
    } else if (targetId) {
      // The saved mood no longer exists (e.g. an old draft): ask for a new one
      // rather than publishing with an id the API would reject.
      setValue("moodId", 0);
    }
  }, [initialData, moods, setValue]);

  const selectMood = (id: number, label: string) => {
    if (selectedMood === label) {
      setValue("moodId", 0);
      setSelectedMood(null);
    } else {
      setValue("moodId", id);
      setSelectedMood(label);
    }
  };

  return { moods, moodsLoading, selectedMood, selectMood };
}
