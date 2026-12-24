"use client";

import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddTitlePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Called once the pop-up has closed, however it was closed, so the page
   * can take the writer to the title line.
   */
  onClosed?: () => void;
}

/**
 * Create Cuentto lets people write before (or without thinking about) a
 * title. If they reach Next with the title line still empty, this gently
 * reminds them to name their story.
 */
export default function AddTitlePrompt({
  open,
  onOpenChange,
  onClosed,
}: AddTitlePromptProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={(event) => {
          // Focus goes to the title line instead of back to Next.
          if (onClosed) {
            event.preventDefault();
            onClosed();
          }
        }}
        className="bg-white border-none w-[calc(100vw-2rem)] max-w-[420px] p-6 sm:p-[30px] rounded-[16px]"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-light-violet">
            <Sparkles className="text-violet w-7 h-7" />
          </div>
          <div className="flex flex-col gap-3">
            <DialogTitle className="text-[22px] text-subtle-black font-normal leading-[28px]">
              Every story deserves a name ✨
            </DialogTitle>
            <DialogDescription asChild>
              <p className="text-[15px] leading-[23px] text-gray">
                Give them a beautiful title that&rsquo;s easy to remember and
                delightful to share.
              </p>
            </DialogDescription>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="mt-2 flex items-center justify-center h-[44px] rounded-[8px] bg-violet text-white text-[14px] font-medium cursor-pointer"
        >
          Add a title
        </button>
      </DialogContent>
    </Dialog>
  );
}
