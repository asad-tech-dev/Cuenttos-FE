"use client";

import TextButton from "@/components/buttons/TextButton";
import DisableableLink from "@/components/common/DisableableLink";
import { useAuthPending } from "@/contexts/AuthPendingContext";

// Added only while an auth request is in flight, so the idle markup is
// unchanged. The `disabled:` variants win over the buttons' cursor-pointer.
const PENDING_CLASSES = " disabled:cursor-not-allowed disabled:opacity-50";

/**
 * The onboarding header's Sign In / Register buttons. Both are disabled while
 * an auth form (e.g. sign in) is submitting.
 */
export default function OnboardHeaderActions() {
  const pending = useAuthPending();
  const pendingClasses = pending ? PENDING_CLASSES : "";

  return (
    <div className="flex flex-row gap-4 items-center justify-end">
      <DisableableLink href="/login" disabled={pending}>
        <TextButton
          text="Sign In"
          className={`w-[68px] h-[40px]${pendingClasses}`}
          disabled={pending}
        />
      </DisableableLink>
      <DisableableLink href="/register" disabled={pending}>
        <button
          className={`w-[103px] h-[40px] text-violet border border-violet rounded-[8px] cursor-pointer text-[14px] font-medium justify-center items-center${pendingClasses}`}
          disabled={pending}
        >
          Register
        </button>
      </DisableableLink>
    </div>
  );
}
