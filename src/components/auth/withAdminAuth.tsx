"use client";

import { useEffect, useState, ComponentType } from "react";
import { useRouter } from "next/navigation";
import {
  hasUnexpiredToken,
  isAdminToken,
  refreshAccessToken,
} from "@/lib/api/auth";
import { AUTH_TOKEN_KEY, getAccessToken } from "@/lib/api/client";

const withAdminAuth = <P extends object>(
  WrappedComponent: ComponentType<P>,
) => {
  const AdminAuthWrapper = (props: P) => {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
      let active = true;

      const resolve = async () => {
        let token = getAccessToken();

        // Ensure we have a valid access token, silently refreshing via the
        // httpOnly cookie if the current one is missing/expired.
        if (!hasUnexpiredToken(token)) {
          try {
            token = await refreshAccessToken();
          } catch {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem("isAdmin");
            if (active) router.replace("/login");
            return;
          }
        }

        if (!isAdminToken(token)) {
          if (active) router.replace("/share");
          return;
        }

        if (active) setIsAuthorized(true);
      };

      resolve();
      return () => {
        active = false;
      };
    }, [router]);

    if (isAuthorized === null) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };

  AdminAuthWrapper.displayName = `withAdminAuth(${
    WrappedComponent.displayName || WrappedComponent.name || "Component"
  })`;

  return AdminAuthWrapper;
};

export default withAdminAuth;
