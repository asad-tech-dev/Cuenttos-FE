import { Zap } from "lucide-react";
import { CloseIcon } from "@/components/icons";
import { ChallengeInfo } from "../cuenttoFormTypes";

interface ChallengeInfoBannerProps {
  info: ChallengeInfo;
  onDismiss: () => void;
}

/** A challenge's full instructions, shown above the editor while writing. */
export default function ChallengeInfoBanner({
  info,
  onDismiss,
}: ChallengeInfoBannerProps) {
  return (
    <div className="w-full mt-[30px] rounded-[16px] border border-amber-200 bg-amber-50 px-6 py-5 flex flex-col gap-2">
      <div className="flex flex-row items-start justify-between gap-4">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-amber-700 text-[12px] font-bold tracking-[0.08em] uppercase break-words">
          <Zap size={14} className="shrink-0 fill-amber-600 text-amber-600" />
          {info.title}
        </span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Hide challenge instructions"
          className="shrink-0 cursor-pointer"
        >
          <CloseIcon width={12} height={12} className="text-amber-700" />
        </button>
      </div>
      <p className="text-subtle-black text-[15px] leading-[24px] whitespace-pre-line break-words">
        {info.description}
      </p>
    </div>
  );
}
