// Shared pieces for the backend API modules. Every module keeps using the
// default axios instance, because the auth interceptor (see authInterceptor.ts)
// is registered on it.

/** Base URL of the Cuentto backend. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** localStorage key holding the access token. */
export const AUTH_TOKEN_KEY = "authToken";

/** The stored access token, or null when signed out (always null on the server). */
export const getAccessToken = (): string | null =>
  typeof window !== "undefined" ? localStorage.getItem(AUTH_TOKEN_KEY) : null;

/** The `Authorization` header for the current session ("" when signed out). */
export const authHeader = (): { Authorization: string } => {
  const token = getAccessToken();
  return { Authorization: token ? `Bearer ${token}` : "" };
};

/** JSON content type plus the `Authorization` header. */
export const jsonAuthHeaders = () => ({
  "Content-Type": "application/json",
  ...authHeader(),
});

/** Stops a CDN or the browser from serving a stale response. */
export const NO_CACHE_HEADERS = {
  "Cache-Control": "no-cache, no-store, must-revalidate",
  Pragma: "no-cache",
};
