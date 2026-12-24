import { RATING_OPTIONS } from "./feedbackOptions";

interface FeedbackRatingPickerProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}

/**
 * Optional "How's Cuentto working for you?" score from 1 to 5. Tapping the
 * picked face again clears it.
 */
export default function FeedbackRatingPicker({
  value,
  onChange,
  disabled,
}: FeedbackRatingPickerProps) {
  const picked = RATING_OPTIONS.find((option) => option.value === value);

  return (
    <div className="flex flex-col gap-3 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <p
          id="feedback-rating-label"
          className="text-[15px] font-semibold text-subtle-black"
        >
          How&apos;s Cuentto working for you?
        </p>
        <span className="inline-flex items-center h-[22px] px-2 rounded-full bg-gray-6 text-[11px] font-semibold text-dark-gray">
          Optional
        </span>
      </div>
      <div
        role="group"
        aria-labelledby="feedback-rating-label"
        className="flex flex-wrap items-center gap-2 sm:gap-3"
      >
        {RATING_OPTIONS.map(({ value: option, label, Icon }) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={label}
              title={label}
              onClick={() => onChange(selected ? null : option)}
              className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "border-violet bg-violet text-white scale-110 shadow-[0_6px_18px_rgba(93,77,190,0.35)]"
                  : "border-light-gray bg-white text-gray hover:border-violet-2 hover:text-violet"
              }`}
            >
              <Icon size={22} strokeWidth={2} aria-hidden />
            </button>
          );
        })}
        <span
          aria-live="polite"
          className="ml-1 text-[13px] font-medium text-violet min-w-[64px]"
        >
          {picked?.label ?? ""}
        </span>
      </div>
    </div>
  );
}
