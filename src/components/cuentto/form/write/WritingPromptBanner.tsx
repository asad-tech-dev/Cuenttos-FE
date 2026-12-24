import { Sparkles } from "lucide-react";
import { WritingPrompt } from "../cuenttoFormTypes";

interface WritingPromptBannerProps {
  prompt: WritingPrompt;
}

/** The prompt picked on /think, shown at the top of the writing step. */
export default function WritingPromptBanner({
  prompt,
}: WritingPromptBannerProps) {
  return (
    <div className="w-full mt-[30px] rounded-[16px] bg-light-violet px-6 py-5 flex flex-col gap-3">
      <div className="flex flex-row items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 text-violet text-[12px] font-semibold tracking-[0.1em] uppercase">
          <Sparkles size={14} className="text-violet" />
          {prompt.groupTitle}
        </span>
      </div>
      <p className="text-subtle-black text-[18px] font-semibold italic leading-[26px]">
        &quot;{prompt.question.text.trim()}&quot;
      </p>
    </div>
  );
}
