"use client";

import { useEffect, useState, ComponentType } from "react";
import { useRouter } from "next/navigation";
import { hasUnexpiredToken, refreshAccessToken } from "@/lib/api/auth";
import { AUTH_TOKEN_KEY, getAccessToken } from "@/lib/api/client";

const withAuth = <P extends object>(WrappedComponent: ComponentType<P>) => {
  const AuthWrapper = (props: P) => {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
      let active = true;
      // Preserve where the user was headed (e.g. a shared prompt's
      // /cuentto/create?promptGroupId=...) so login can send them back.
      const loginTarget = `/login?redirect=${encodeURIComponent(
        window.location.pathname + window.location.search,
      )}`;

      const resolve = async () => {
        if (hasUnexpiredToken(getAccessToken())) {
          if (active) setIsAuthenticated(true);
          return;
        }
        // Access token missing or expired — try a silent refresh via the
        // httpOnly refresh cookie before sending the user to /login.
        try {
          await refreshAccessToken();
          if (active) setIsAuthenticated(true);
        } catch {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          if (active) router.replace(loginTarget);
        }
      };

      resolve();
      return () => {
        active = false;
      };
    }, [router]);

    if (isAuthenticated === null) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };

  AuthWrapper.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || "Component"})`;

  return AuthWrapper;
};

export default withAuth;
