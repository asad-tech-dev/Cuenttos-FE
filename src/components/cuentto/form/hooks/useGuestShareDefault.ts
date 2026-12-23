import { useEffect, useRef, useState } from "react";
import { UseFormSetValue } from "react-hook-form";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Group } from "@/types/group";

interface UseGuestShareDefaultOptions {
  isEdit: boolean;
  stepParam: string | null;
  guestSignedIn: boolean;
  innerCircleGroup?: Group;
  setValue: UseFormSetValue<CuenttoCreateData>;
}

/**
 * Starts a guest who has just signed in on Public, and returns a key that
 * remounts the share list so it shows that default.
 */
export function useGuestShareDefault({
  isEdit,
  stepParam,
  guestSignedIn,
  innerCircleGroup,
  setValue,
}: UseGuestShareDefaultOptions): number {
  // A guest who just signed up or in after writing (through the pop-up, or
  // the `?step=3` return from the login page) never saw the share options,
  // so start them on Public, the same default members get (a restored draft
  // can't carry an older choice over). Applied once, so any change they make
  // afterwards sticks. The share list only reads its selection on mount, so
  // it's remounted to show the default.
  const guestShareDefaultApplied = useRef(false);
  const [guestShareDefaultKey, setGuestShareDefaultKey] = useState(0);
  useEffect(() => {
    if (isEdit || !innerCircleGroup) return;
    if (stepParam !== "3" && !guestSignedIn) return;
    if (guestShareDefaultApplied.current) return;
    guestShareDefaultApplied.current = true;
    setValue("isSelfShared", false);
    setValue("isPublic", true);
    setValue("groupIds", []);
    setGuestShareDefaultKey((key) => key + 1);
  }, [isEdit, stepParam, guestSignedIn, innerCircleGroup, setValue]);

  return guestShareDefaultKey;
}
