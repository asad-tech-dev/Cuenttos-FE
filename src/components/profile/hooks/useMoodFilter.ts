import { useEffect, useMemo, useState } from "react";
import { Cuentto } from "@/types/cuentto";
import { Mood } from "@/types/mood";

/**
 * Mood filter for a list of cuenttos: the moods present (sorted by id), the
 * selected one, and the cuenttos matching it. The selection is cleared when
 * `resetKey` changes or its mood no longer appears in the list.
 */
export function useMoodFilter(cuenttos: Cuentto[], resetKey: unknown) {
  const [selectedMoodId, setSelectedMoodId] = useState<number | null>(null);

  useEffect(() => {
    setSelectedMoodId(null);
  }, [resetKey]);

  const availableMoods = useMemo(() => {
    const seen = new Map<number, Mood>();
    for (const c of cuenttos) {
      const m = c.mood;
      if (m?.id != null && !seen.has(m.id)) {
        seen.set(m.id, { ...m, id: m.id });
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.id - b.id);
  }, [cuenttos]);

  const filteredCuenttos = useMemo(() => {
    if (selectedMoodId == null) return cuenttos;
    return cuenttos.filter((c) => c.mood?.id === selectedMoodId);
  }, [cuenttos, selectedMoodId]);

  useEffect(() => {
    if (
      selectedMoodId != null &&
      !availableMoods.some((m) => m.id === selectedMoodId)
    ) {
      setSelectedMoodId(null);
    }
  }, [availableMoods, selectedMoodId]);

  return { selectedMoodId, setSelectedMoodId, availableMoods, filteredCuenttos };
}
