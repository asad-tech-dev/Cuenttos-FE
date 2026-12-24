import { FeedbackCategory } from "@/lib/schemas/feedback";
import { CATEGORY_OPTIONS } from "./feedbackOptions";

interface FeedbackCategoryPickerProps {
  value: FeedbackCategory | null;
  onChange: (value: FeedbackCategory) => void;
  error?: string;
  disabled?: boolean;
}

/** "What's it about?": one of four cards, built on native radio inputs. */
export default function FeedbackCategoryPicker({
  value,
  onChange,
  error,
  disabled,
}: FeedbackCategoryPickerProps) {
  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? "feedback-category-error" : undefined}
      className="flex flex-col gap-3 min-w-0"
    >
      <legend className="mb-3 text-[15px] font-semibold text-subtle-black">
        What&apos;s it about?
      </legend>
      <div className="grid grid-cols-2 2xl:grid-cols-4 gap-3">
        {CATEGORY_OPTIONS.map(({ value: option, label, hint, Icon }) => {
          const selected = value === option;
          return (
            <label
              key={option}
              className={`group relative flex flex-col gap-3 min-w-0 rounded-[16px] border p-3 sm:p-4 cursor-pointer transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 ${
                selected
                  ? "border-violet bg-light-violet/50 shadow-[0_6px_18px_rgba(93,77,190,0.15)]"
                  : "border-light-gray bg-white hover:border-violet-2 hover:bg-gray-5"
              }`}
            >
              <input
                type="radio"
                name="feedback-category"
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 ${
                  selected
                    ? "bg-violet text-white"
                    : "bg-light-violet text-violet"
                }`}
              >
                <Icon size={18} strokeWidth={2} aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[14px] font-semibold text-subtle-black">
                  {label}
                </span>
                <span className="text-[12px] leading-[17px] text-gray">
                  {hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id="feedback-category-error" className="text-[13px] text-dark-red">
          {error}
        </p>
      )}
    </fieldset>
  );
}
