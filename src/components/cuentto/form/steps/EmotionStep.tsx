import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import VioletButton from "@/components/buttons/VioletButton";
import { CheckIcon } from "@/components/icons";
import { SheetTitle } from "@/components/ui/sheet";
import { Mood } from "@/types/mood";
import { getDarkerColor } from "../cuenttoFormUtils";

interface EmotionStepProps {
  moods: Mood[];
  moodsLoading: boolean;
  /** Title of the picked mood. */
  selectedMood: string | null;
  onSelectMood: (id: number, label: string) => void;
  moodError?: FieldError;
  /** The form's hidden mood field. */
  moodIdField: UseFormRegisterReturn<"moodId">;
  isAuthed: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

/** Step 2: pick the emotion felt while writing. */
export default function EmotionStep({
  moods,
  moodsLoading,
  selectedMood,
  onSelectMood,
  moodError,
  moodIdField,
  isAuthed,
  onPrevious,
  onNext,
}: EmotionStepProps) {
  return (
    <>
      <div className="flex flex-col justify-start items-start flex-1 min-h-0">
        <p className="text-[14px] font-medium text-gray">Emotions</p>
        <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
          What emotion did you feel when writing{" "}
          <br className="hidden sm:inline" />
          the story?
        </SheetTitle>
        <div className="grid grid-cols-2 md:flex md:flex-wrap md:items-center md:content-start gap-2.5 sm:gap-3.5 mt-6 sm:mt-8 w-full content-start flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-1 py-2 pb-8">
          {moodsLoading ? (
            Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="w-full md:w-28 h-[44px] sm:h-[46px] rounded-full bg-light-gray/60 animate-pulse shrink-0"
              />
            ))
          ) : (
            moods.map((mood) => {
              const isSelected = selectedMood === mood.title;
              const darkerCheckColor = getDarkerColor(mood.color, 0.55);
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => onSelectMood(mood.id, mood.title)}
                  className={`w-full md:w-auto min-h-[44px] sm:min-h-[46px] py-2.5 px-3 sm:px-4 md:px-5 flex items-center justify-center gap-2 rounded-full cursor-pointer text-[13px] sm:text-[14px] font-medium tracking-tight text-subtle-black whitespace-nowrap shrink-0 select-none transition-all duration-150 ease-out active:scale-95 hover:brightness-95 ${
                    isSelected ? "font-semibold shadow-xs" : ""
                  }`}
                  style={{
                    backgroundColor: mood.color || "#EEEAFE",
                  }}
                >
                  {isSelected && (
                    <CheckIcon
                      width={13}
                      height={10}
                      color={darkerCheckColor}
                      className="shrink-0"
                    />
                  )}
                  <span className="truncate md:overflow-visible">{mood.title}</span>
                </button>
              );
            })
          )}
        </div>
        {moodError && !selectedMood && (
          <p className="text-red mt-4 text-left w-full text-[13px] font-medium">
            {moodError.message}
          </p>
        )}
      </div>
      <input type="hidden" {...moodIdField} />

      <div className="flex flex-row justify-end items-center gap-6">
        <p
          className="text-violet text-[14px] font-medium cursor-pointer"
          onClick={onPrevious}
        >
          previous step
        </p>
        <VioletButton
          text={!isAuthed ? "Share" : "Next"}
          className={!isAuthed ? "w-[87px]" : "w-[80px]"}
          type="button"
          onClick={onNext}
        />
      </div>
    </>
  );
}
