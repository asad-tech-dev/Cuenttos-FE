"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, PenLine } from "lucide-react";
import CuenttoFeedCard from "@/components/cuentto/CuenttoFeedCard";
import MoodPill from "@/components/cuentto/MoodPill";
import { SkeletonCuenttoFeed } from "@/components/skeletons/CuenttoFeedSkeleton";
import { Cuentto } from "@/types/cuentto";
import { Mood } from "@/types/mood";

interface ProfileStoriesTabProps {
  isSelf: boolean;
  loading: boolean;
  error: string | null;
  /** Every cuentto on the profile (decides between the list and the empty state). */
  cuenttos: Cuentto[];
  /** The cuenttos matching the selected mood. */
  filteredCuenttos: Cuentto[];
  availableMoods: Mood[];
  selectedMoodId: number | null;
  onSelectMood: (moodId: number | null) => void;
  onCuenttoDeleted: (id: number) => void;
}

/** The About tab: the profile's cuenttos with a mood filter. */
export default function ProfileStoriesTab({
  isSelf,
  loading,
  error,
  cuenttos,
  filteredCuenttos,
  availableMoods,
  selectedMoodId,
  onSelectMood,
  onCuenttoDeleted,
}: ProfileStoriesTabProps) {
  return (
    <section className="flex flex-col gap-4 sm:gap-5 w-full min-w-0 animate-in fade-in duration-200">
      {loading ? (
        <SkeletonCuenttoFeed />
      ) : error ? (
        <div className="flex w-full items-center justify-center rounded-[18px] border border-dashed border-red/40 bg-red/5 px-4 py-8 text-[14px] text-red">
          {error}
        </div>
      ) : cuenttos.length === 0 ? (
        /* Enhanced Empty State for Cuenttos */
        <div className="flex flex-col items-center justify-center text-center rounded-[20px] sm:rounded-[24px] border border-dashed border-light-gray bg-gradient-to-b from-white to-light-beige/30 p-8 sm:p-12 w-full">
          <div className="flex h-[56px] w-[56px] sm:h-[64px] sm:w-[64px] items-center justify-center rounded-full bg-violet/10 text-violet mb-3.5">
            <BookOpen size={26} />
          </div>
          <h3 className="text-[17px] sm:text-[20px] font-bold text-subtle-black">
            {isSelf ? "No Cuenttos written yet" : "No Cuenttos to show"}
          </h3>
          <p className="text-[13px] sm:text-[14px] text-gray mt-1.5 max-w-[420px] leading-relaxed">
            {isSelf
              ? "Start writing your first Cuentto today to document memories, thoughts, and personal stories."
              : "Cuenttos this user shares with you will appear here."}
          </p>
          {isSelf && (
            <Link
              href="/cuentto/create"
              className="inline-flex items-center gap-2 mt-4 sm:mt-5 px-5 py-2.5 rounded-full bg-violet hover:bg-dark-violet text-white text-[13px] sm:text-[14px] font-semibold shadow-[0_4px_14px_rgba(93,77,190,0.3)] transition-all"
            >
              <PenLine size={15} />
              Write a new Cuentto
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mood Filter chips */}
          <div
            role="tablist"
            aria-label="Filter cuenttos by mood"
            className="flex flex-nowrap items-center gap-2 overflow-x-auto md:flex-wrap md:overflow-visible hide-scrollbar w-full py-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <MoodPill
              role="tab"
              selected={selectedMoodId == null}
              aria-selected={selectedMoodId == null}
              onClick={() => onSelectMood(null)}
            >
              All
            </MoodPill>
            {availableMoods.map((mood) => (
              <MoodPill
                key={mood.id}
                role="tab"
                mood={mood}
                selected={selectedMoodId === mood.id}
                aria-selected={selectedMoodId === mood.id}
                onClick={() => onSelectMood(mood.id)}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedMoodId ?? "all"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-col gap-4 sm:gap-5 w-full min-w-0"
            >
              {filteredCuenttos.map((cuentto) => (
                <CuenttoFeedCard
                  key={cuentto.id}
                  cuentto={cuentto}
                  onDeleted={onCuenttoDeleted}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </section>
  );
}
