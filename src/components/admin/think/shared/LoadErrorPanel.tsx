"use client";

interface LoadErrorPanelProps {
  /** The message explaining why the list couldn't load. */
  message: string;
  onRetry: () => void;
}

/** Red panel shown in place of an admin list that failed to load, with a retry button. */
export default function LoadErrorPanel({ message, onRetry }: LoadErrorPanelProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[16px] border border-red/40 bg-red/5 p-6">
      <p className="text-[14px] leading-[22px] text-dark-red">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-[44px] items-center justify-center rounded-[10px] bg-violet px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
