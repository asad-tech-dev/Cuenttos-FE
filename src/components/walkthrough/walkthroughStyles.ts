import { PopoverPosition } from "@/lib/walkthrough";

// Spotlight and card glide between steps on the same curve, so they arrive
// together. Opacity is included for the card's first appearance.
export const MOVE_TRANSITION_CLASS =
  "transition-[top,left,width,height,opacity] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

// On the narrowest phones the labels need the room more than the icons do.
export const BUTTON_ICON_CLASS = "shrink-0 max-[359px]:hidden";

const buttonBaseClass =
  "inline-flex h-[44px] min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[100px] px-4 max-[359px]:px-3 text-[14px] cursor-pointer transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2";

export const secondaryButtonClass = `${buttonBaseClass} flex-1 border border-light-violet bg-white font-medium text-violet hover:border-violet-2 hover:bg-light-violet/50 active:scale-[0.98]`;

export const primaryButtonClass = `${buttonBaseClass} group flex-[1.4] bg-gradient-to-r from-violet to-violet-3 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(93,77,190,0.9)] hover:-translate-y-px hover:shadow-[0_14px_28px_-10px_rgba(93,77,190,1)] hover:brightness-105 active:translate-y-0 active:scale-[0.98]`;

// The little diamond on the card's edge that points at the target.
export const arrowStyle = ({ placement, arrow }: PopoverPosition) => {
  const offset = (arrow ?? 0) - 6;
  switch (placement) {
    case "right":
      return { left: -6, top: offset };
    case "left":
      return { right: -6, top: offset };
    case "bottom":
      return { top: -6, left: offset };
    default:
      return { bottom: -6, left: offset };
  }
};
