"use client";

import { useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import Spinner from "@/components/common/Spinner";
import { AdminFeedbackItem } from "@/lib/api/adminFeedback";
import {
  CATEGORY_OPTIONS,
  RATING_OPTIONS,
} from "@/components/feedback/feedbackOptions";

interface DeleteFeedbackDialogProps {
  /** The feedback waiting for confirmation; null keeps the dialog closed. */
  item: AdminFeedbackItem | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * "Delete this feedback?" — shows what is about to go, so the admin can be
 * sure it's the right one. Can't be dismissed while the delete is running.
 */
export default function DeleteFeedbackDialog({
  item,
  deleting,
  onCancel,
  onConfirm,
}: DeleteFeedbackDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Keep showing the last item while the dialog animates closed.
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  const topic = CATEGORY_OPTIONS.find((o) => o.value === shown?.category);
  const rating = RATING_OPTIONS.find((o) => o.value === shown?.rating);

  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        if (!open && !deleting) onCancel();
      }}
    >
      <DialogContent
        // The safe choice gets focus first on a destructive dialog.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelRef.current?.focus();
        }}
        className="bg-white border-none w-[calc(100vw-2rem)] max-w-[440px] sm:max-w-[440px] max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 gap-0 rounded-[20px] shadow-[0_24px_64px_rgba(37,16,58,0.25)]"
      >
        <DialogClose
          aria-label="Close"
          disabled={deleting}
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-gray transition-colors hover:bg-gray-6 hover:text-subtle-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        >
          <X size={18} />
        </DialogClose>

        <div className="flex flex-col gap-5 p-5 pt-7 sm:p-7">
          <div className="flex flex-col items-center text-center gap-3 sm:flex-row sm:items-start sm:text-left sm:gap-4">
            <span className="relative flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-red/10 text-red">
              <span
                aria-hidden
                className="absolute inset-0 rounded-full ring-8 ring-red/5"
              />
              <Trash2 size={22} aria-hidden />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 sm:pr-6">
              <DialogTitle className="text-[19px] leading-[26px] font-semibold text-subtle-black">
                Delete this feedback?
              </DialogTitle>
              <DialogDescription className="text-[14px] leading-[21px] text-gray">
                {shown ? (
                  <>
                    This permanently removes the feedback from{" "}
                    <span className="font-semibold text-subtle-black break-all">
                      @{shown.user.username}
                    </span>
                    . This can&apos;t be undone.
                  </>
                ) : (
                  "This can't be undone."
                )}
              </DialogDescription>
            </div>
          </div>

          {shown && (
            <div className="flex flex-col gap-2.5 rounded-[14px] border border-light-gray bg-gray-5 p-4 text-left">
              <div className="flex flex-wrap items-center gap-2">
                {topic && (
                  <span className="inline-flex items-center gap-1.5 h-[24px] px-2.5 rounded-full bg-light-violet text-violet text-[11px] font-semibold">
                    <topic.Icon size={12} aria-hidden />
                    {topic.label}
                  </span>
                )}
                <span className="inline-flex items-center h-[24px] px-2.5 rounded-full border border-light-gray bg-white text-dark-gray text-[11px] font-semibold">
                  {rating ? `${rating.value}/5 · ${rating.label}` : "Not rated"}
                </span>
              </div>
              <p className="line-clamp-3 whitespace-pre-wrap break-words text-[13px] leading-[20px] text-subtle-black">
                {shown.message}
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="inline-flex h-[44px] items-center justify-center rounded-[100px] border border-light-gray bg-white px-6 text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-2"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="inline-flex h-[44px] min-w-[150px] items-center justify-center gap-2 rounded-[100px] bg-red px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(255,86,86,0.3)] transition-colors duration-200 hover:bg-dark-red disabled:cursor-not-allowed disabled:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red/40 focus-visible:ring-offset-2"
            >
              {deleting ? (
                <>
                  <Spinner size="w-4 h-4" borderSize="border-2" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 size={16} aria-hidden />
                  Delete feedback
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
