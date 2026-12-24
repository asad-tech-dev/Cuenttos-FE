"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

interface AuthPendingContextValue {
  /** True while an auth request (e.g. sign in) is in flight. */
  pending: boolean;
  setPending: (pending: boolean) => void;
}

const AuthPendingContext = createContext<AuthPendingContextValue>({
  pending: false,
  // Outside the provider (e.g. the landing page header) nothing is ever
  // pending, so updates are simply ignored.
  setPending: () => {},
});

/**
 * Shares the auth screens' "request in flight" state with the onboarding
 * header, so its navigation can be locked while a form is submitting.
 */
export function AuthPendingProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(false);

  return (
    <AuthPendingContext.Provider value={{ pending, setPending }}>
      {children}
    </AuthPendingContext.Provider>
  );
}

/** Whether an auth request is currently in flight. */
export function useAuthPending(): boolean {
  return useContext(AuthPendingContext).pending;
}

/**
 * Publishes a form's loading state as the shared auth-pending state, and
 * clears it when the form unmounts.
 */
export function useSyncAuthPending(pending: boolean) {
  const { setPending } = useContext(AuthPendingContext);

  useEffect(() => {
    setPending(pending);
    return () => setPending(false);
  }, [pending, setPending]);
}
