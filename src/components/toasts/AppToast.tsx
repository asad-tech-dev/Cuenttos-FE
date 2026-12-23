"use client";

import { toast } from "sonner";
import { CircleAlert, CircleCheck, Info, X, LucideIcon } from "lucide-react";

/** The kind of message a toast carries; sets its icon and accent colour. */
export type ToastVariant = "error" | "success" | "info";

interface ToastOptions {
  /** Short headline, e.g. "Sign in failed". */
  title: string;
  /** Optional supporting detail shown under the title. */
  description?: string;
  variant?: ToastVariant;
  /** How long the toast stays up, in ms. */
  duration?: number;
}

interface VariantStyle {
  icon: LucideIcon;
  badge: string;
  accent: string;
}

const VARIANT_STYLES: Record<ToastVariant, VariantStyle> = {
  error: {
    icon: CircleAlert,
    badge: "bg-[#FFECEC] text-dark-red",
    accent: "bg-red",
  },
  success: {
    icon: CircleCheck,
    badge: "bg-light-violet text-violet",
    accent: "bg-violet",
  },
  info: {
    icon: Info,
    badge: "bg-light-violet text-violet",
    accent: "bg-violet-3",
  },
};

interface ToastCardProps extends Omit<ToastOptions, "duration"> {
  onDismiss: () => void;
}

/** The toast's card: accent bar, icon badge, title/description and close. */
export function ToastCard({
  title,
  description,
  variant = "info",
  onDismiss,
}: ToastCardProps) {
  const { icon: Icon, badge, accent } = VARIANT_STYLES[variant];

  return (
    <div className="relative flex w-full items-start gap-3 overflow-hidden rounded-[14px] bg-white py-3.5 pl-5 pr-3 font-sans shadow-[0_16px_40px_-12px_rgba(37,16,58,0.45)] ring-1 ring-black/5">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${accent}`} />
      <span
        aria-hidden
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${badge}`}
      >
        <Icon size={20} strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[14px] font-semibold leading-5 text-subtle-black">
          {title}
        </p>
        {description && (
          <p className="mt-0.5 text-[13px] leading-5 text-gray-4 break-words">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="-mr-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-7 transition-colors hover:bg-gray-6 hover:text-subtle-black focus-visible:outline-2 focus-visible:outline-violet"
      >
        <X size={16} strokeWidth={2.25} />
      </button>
    </div>
  );
}

/**
 * Shows a toast card at the top centre of the screen. Rendered by the app's
 * <Toaster />; sonner handles stacking, swipe-to-dismiss and pause-on-hover.
 */
export function showToast({
  title,
  description,
  variant = "info",
  duration = 5000,
}: ToastOptions) {
  return toast.custom(
    (id) => (
      <ToastCard
        title={title}
        description={description}
        variant={variant}
        onDismiss={() => toast.dismiss(id)}
      />
    ),
    { duration, position: "top-center" },
  );
}
