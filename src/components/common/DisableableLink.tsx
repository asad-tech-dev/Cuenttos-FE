"use client";

import Link from "next/link";
import { ComponentProps, MouseEvent } from "react";

interface DisableableLinkProps extends ComponentProps<typeof Link> {
  /** Blocks navigation (click and keyboard) and marks the link aria-disabled. */
  disabled?: boolean;
}

/**
 * A next/link that can be disabled. While enabled it renders exactly like a
 * plain `Link`; while disabled it is skipped by Tab and ignores clicks.
 */
export default function DisableableLink({
  disabled = false,
  onClick,
  ...props
}: DisableableLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      // next/link skips navigation when the click was default-prevented.
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  return (
    <Link
      {...props}
      onClick={handleClick}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : props.tabIndex}
    />
  );
}
