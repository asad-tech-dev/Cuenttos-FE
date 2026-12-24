import axios from "axios";
import { Cuentto, FeaturedCuentto } from "@/types/cuentto";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { API_URL, authHeader, jsonAuthHeaders } from "./client";

export interface CuenttoUpdatePayload {
  title: string;
  description: string;
  duration?: number;
  moodId: number;
  musicId?: number;
  isPublic?: boolean;
  isSelfShared?: boolean;
  groupIds?: number[];
}

/** Older responses omit `groupIds`; derive it from `groups` when missing. */
const withGroupIds = (cuentto: Cuentto): Cuentto => ({
  ...cuentto,
  groupIds: cuentto.groupIds ?? cuentto.groups?.map((group) => group.id) ?? [],
});

export const fetchAllCuenttos = async (): Promise<Cuentto[]> => {
  const response = await axios.get(`${API_URL}/api/feed/all`, {
    headers: authHeader(),
  });
  return response.data.cuenttos;
};

export const fetchMyCuenttos = async (
  moodId?: number,
): Promise<Cuentto[]> => {
  const response = await axios.get(`${API_URL}/api/feed/me`, {
    headers: authHeader(),
    params: moodId != null ? { moodId } : undefined,
  });
  return response.data.cuenttos ?? [];
};

/**
 * Another user's cuenttos that the signed-in user is allowed to see — the
 * same rules as their Share feed (public posts, followers-only posts of people
 * they follow, and posts shared to circles they belong to). Taken from the
 * feed rather than /api/cuentto/user/:id, which also returns posts shared to
 * circles the viewer isn't part of.
 */
export const fetchVisibleCuenttosOf = async (
  userId: number,
): Promise<Cuentto[]> => {
  const cuenttos = await fetchAllCuenttos();
  return (cuenttos ?? []).filter((c) => c.user?.id === userId);
};

export const fetchFeaturedCuenttos = async (): Promise<FeaturedCuentto[]> => {
  const response = await axios.get(`${API_URL}/api/feed/featured`, {
    headers: authHeader(),
  });
  return response.data.cuenttos.slice(0, 4);
};

export const createCuentto = async (data: CuenttoCreateData) => {
  const response = await axios.post(`${API_URL}/api/cuentto`, data, {
    headers: jsonAuthHeaders(),
  });
  return response.data;
};

export const fetchDetailCuentto = async (id: number): Promise<Cuentto> => {
  const response = await axios.get(`${API_URL}/api/cuentto/detail/${id}`, {
    headers: authHeader(),
  });
  return withGroupIds(response.data.cuentto as Cuentto);
};

export const fetchDetailCuenttoBySlug = async (
  usernameSlug: string,
  slug: string,
): Promise<Cuentto> => {
  const response = await axios.get(
    `${API_URL}/api/cuentto/${encodeURIComponent(usernameSlug)}/${encodeURIComponent(slug)}`,
    { headers: authHeader() },
  );
  return withGroupIds(response.data.cuentto as Cuentto);
};

export const deleteCuentto = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/api/cuentto/${id}`, {
    headers: authHeader(),
  });
};

export const updateCuentto = async (
  id: number,
  data: CuenttoUpdatePayload,
) => {
  const response = await axios.put(`${API_URL}/api/cuentto/${id}`, data, {
    headers: jsonAuthHeaders(),
  });
  return response.data;
};
