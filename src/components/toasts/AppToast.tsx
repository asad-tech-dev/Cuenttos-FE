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
  /** Icon badge: tinted circle in the variant's theme colour. */
  badge: string;
  /** Soft glow behind the badge, so the card picks up the variant colour. */
  glow: string;
}

// Theme tokens only (see globals.css): red for errors, violet for the rest.
const VARIANT_STYLES: Record<ToastVariant, VariantStyle> = {
  error: {
    icon: CircleAlert,
    badge: "bg-red/15 text-red ring-1 ring-red/30",
    glow: "bg-red/25",
  },
  success: {
    icon: CircleCheck,
    badge: "bg-violet/30 text-violet-2 ring-1 ring-violet-2/30",
    glow: "bg-violet/40",
  },
  info: {
    icon: Info,
    badge: "bg-violet/30 text-violet-2 ring-1 ring-violet-2/30",
    glow: "bg-violet/40",
  },
};

interface ToastCardProps extends Omit<ToastOptions, "duration"> {
  onDismiss: () => void;
}

/**
 * The toast's card, styled like the onboarding screens it appears on: a
 * frosted dark-violet panel (as the header), white title, off-white detail,
 * a theme-coloured icon badge and a close button.
 */
export function ToastCard({
  title,
  description,
  variant = "info",
  onDismiss,
}: ToastCardProps) {
  const { icon: Icon, badge, glow } = VARIANT_STYLES[variant];

  return (
    <div className="relative flex w-full items-start gap-3 overflow-hidden rounded-[16px] border border-white/10 bg-dark-violet/90 py-3.5 pl-4 pr-3 font-sans shadow-[0_12px_32px_rgba(20,10,40,0.45)] backdrop-blur-md">
      <span
        aria-hidden
        className={`pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full blur-2xl ${glow}`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <span
        aria-hidden
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${badge}`}
      >
        <Icon size={20} strokeWidth={2.25} />
      </span>
      <div className="relative min-w-0 flex-1 pt-0.5">
        <p className="text-[14px] font-semibold leading-5 text-white">
          {title}
        </p>
        {description && (
          <p className="mt-0.5 text-[13px] leading-5 text-offwhite break-words">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="relative -mr-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-2"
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
