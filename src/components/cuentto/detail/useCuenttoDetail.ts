"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { refreshAccessToken } from "@/lib/api/auth";
import { Cuentto } from "@/types/cuentto";
import { isStoredTokenValid, isTokenExpired } from "./cuenttoDetailUtils";

interface CuenttoDetailState {
  cuentto: Cuentto | null;
  loading: boolean;
  /** Null until the first load settles. */
  needsAuth: boolean | null;
  isAuthenticated: boolean;
  notFound: boolean;
}

/**
 * Loads the cuentto for the detail view. A private cuentto (no public link)
 * requires a signed-in viewer: guests go to /login, and an expired access
 * token is silently refreshed first. 400/404 responses show "not found";
 * any other failure redirects to /login.
 */
export function useCuenttoDetail(
  fetchCuentto: () => Promise<Cuentto>,
  paramsValid: boolean,
): CuenttoDetailState {
  const router = useRouter();
  const [cuentto, setCuentto] = useState<Cuentto | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsAuth, setNeedsAuth] = useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!paramsValid) {
      setIsAuthenticated(isStoredTokenValid());
      setNotFound(true);
      setNeedsAuth(false);
      return;
    }

    const getCuentto = async () => {
      try {
        setLoading(true);
        const data = await fetchCuentto();
        setCuentto(data);

        if (!data.publicLink) {
          const token = localStorage.getItem("authToken");
          if (!token) {
            router.replace(
              `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
            );
            return;
          }
          try {
            if (isTokenExpired(token)) {
              // Access token expired — try a silent refresh via the httpOnly
              // refresh cookie before sending the user to /login. Only redirect
              // if that refresh fails.
              try {
                await refreshAccessToken();
              } catch {
                localStorage.removeItem("authToken");
                router.replace("/login");
                return;
              }
            }
          } catch (error) {
            console.error("Invalid token", error);
            localStorage.removeItem("authToken");
            router.replace(
              `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
            );
            return;
          }
        }
        setIsAuthenticated(isStoredTokenValid());
        setNeedsAuth(false);
      } catch (error) {
        console.log(error);
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;
        if (status === 404 || status === 400) {
          setIsAuthenticated(isStoredTokenValid());
          setNotFound(true);
          setNeedsAuth(false);
          return;
        }
        router.replace(
          `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
        );
      } finally {
        setLoading(false);
      }
    };
    getCuentto();
  }, [paramsValid, fetchCuentto, router]);

  return { cuentto, loading, needsAuth, isAuthenticated, notFound };
}
