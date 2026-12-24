import { Dispatch, SetStateAction, useState } from "react";
import { saveCuenttoDraft } from "@/lib/cuenttoDraft";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";

interface UseGuestSignupOptions {
  draftKey: string | null;
  loadGroups: () => Promise<void>;
  setIsAuthed: Dispatch<SetStateAction<boolean>>;
  setStep: Dispatch<SetStateAction<number>>;
}

/**
 * The sign-up pop-up a guest sees when sharing what they wrote from a
 * shared prompt link.
 */
export function useGuestSignup({
  draftKey,
  loadGroups,
  setIsAuthed,
  setStep,
}: UseGuestSignupOptions) {
  // A guest (writing from a shared prompt link) who taps Share is invited to
  // create an account or sign in right in a pop-up, without leaving the page.
  // Their writing is also saved to the session, as a safety net if the tab
  // reloads mid-way.
  const [guestSignupOpen, setGuestSignupOpen] = useState(false);
  // True once they've signed in through that pop-up on this page.
  const [guestSignedIn, setGuestSignedIn] = useState(false);
  const askGuestToSignUp = (data: CuenttoCreateData) => {
    saveCuenttoDraft(draftKey, data);
    setGuestSignupOpen(true);
  };

  // Signed in from the pop-up: the page carries on as a member. Their circles
  // load first so the share step opens with all their options ready.
  const handleGuestAuthenticated = async () => {
    setGuestSignupOpen(false);
    setIsAuthed(true);
    setGuestSignedIn(true);
    await loadGroups();
    setStep(3);
  };

  return {
    guestSignupOpen,
    setGuestSignupOpen,
    guestSignedIn,
    askGuestToSignUp,
    handleGuestAuthenticated,
  };
}
