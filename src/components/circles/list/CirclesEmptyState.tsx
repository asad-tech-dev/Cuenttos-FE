import { Plus } from "lucide-react";
import CirclesIllustration from "../CirclesIllustration";
import { CirclesTab } from "../hooks/useCirclesTab";

interface CirclesEmptyStateProps {
  /** The open tab, which decides the copy (and whether to offer creating). */
  tab: CirclesTab;
  onCreate: () => void;
}

/** Shown when the open Circles tab has no circles in it. */
export default function CirclesEmptyState({
  tab,
  onCreate,
}: CirclesEmptyStateProps) {
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-light-gray bg-gray-5 px-6 py-14 text-center sm:py-20">
      <CirclesIllustration />
      <h2 className="mt-5 text-[20px] sm:text-[22px] font-semibold text-dark-violet">
        {tab === "joined" ? "No joined circles yet" : "No circles yet"}
      </h2>
      <p className="mt-2 max-w-[420px] text-[14px] sm:text-[15px] leading-[22px] text-gray">
        {tab === "joined"
          ? "When someone adds you to one of their circles, it will show up here with everything they share with it."
          : "Create a circle for the people closest to you and share Cuenttos with just them."}
      </p>
      {tab === "mine" && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-6 inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-[100px] bg-violet text-white text-[14px] font-semibold transition-colors duration-200 hover:bg-violet-3 cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} strokeWidth={2.5} />
          Create circle
        </button>
      )}
    </div>
  );
}
