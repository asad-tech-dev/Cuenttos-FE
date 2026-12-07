import { Group, GroupDetail } from "@/types/group";
import { Cuentto } from "@/types/cuentto";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const authHeaders = () => {
  const token = localStorage.getItem("authToken");
  return { Authorization: token ? `Bearer ${token}` : "" };
};

export const fetchGroups = async (): Promise<Group[]> => {
  const token = localStorage.getItem("authToken");
  const response = await axios.get(`${API_URL}/api/group/user`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return response.data.groups;
};

/**
 * Every circle the signed-in user belongs to: the ones they made and the ones
 * someone else added them to. The backend answers 404 when there are none,
 * which here is just an empty list.
 */
export const fetchMyCircles = async (): Promise<Group[]> => {
  try {
    const response = await axios.get(`${API_URL}/api/group/user`, {
      headers: authHeaders(),
    });
    return response.data?.groups ?? [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return [];
    throw err;
  }
};

/** A circle with its creator and members. */
export const fetchGroupDetail = async (
  groupId: number,
): Promise<GroupDetail> => {
  const response = await axios.get(`${API_URL}/api/group/detail/${groupId}`, {
    headers: authHeaders(),
  });
  const group = response.data?.group ?? {};
  return { ...group, members: group.members ?? [] };
};

/** Cuenttos shared to a circle (only its members may see them). */
export const fetchGroupCuenttos = async (
  groupId: number,
): Promise<Cuentto[]> => {
  const response = await axios.get(
    `${API_URL}/api/group/${groupId}/cuenttos`,
    { headers: authHeaders() },
  );
  return response.data?.cuenttos ?? [];
};

/**
 * Rename or re-describe a circle (its creator only; the backend refuses the
 * default Inner Circle). An empty `emoji` clears it.
 */
export const updateGroup = async (
  groupId: number,
  data: { name: string; description: string; emoji: string },
): Promise<Group> => {
  const response = await axios.put(`${API_URL}/api/group/${groupId}`, data, {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
  return response.data.group;
};

/** Delete a circle (its creator only; never the default Inner Circle). */
export const deleteGroup = async (groupId: number): Promise<void> => {
  await axios.delete(`${API_URL}/api/group/${groupId}`, {
    headers: authHeaders(),
  });
};

export type CreateGroupData = {
  name: string;
  description: string;
  emoji?: string;
};

export const createGroup = async (data: CreateGroupData): Promise<Group> => {
  const token = localStorage.getItem("authToken");
  const response = await axios.post(`${API_URL}/api/group`, data, {
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return response.data.group;
};

/**
 * Ids of the people in a circle, not counting its creator (the backend lists
 * only `member`-role rows, the same set `addGroupMembers` replaces).
 */
export const fetchGroupMemberIds = async (
  groupId: number,
): Promise<number[]> => {
  const token = localStorage.getItem("authToken");
  const response = await axios.get(`${API_URL}/api/group/detail/${groupId}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  const members: { user?: { id?: unknown } }[] =
    response.data?.group?.members ?? [];
  return members
    .map((m) => m.user?.id)
    .filter((id): id is number => typeof id === "number");
};

/**
 * Set a circle's members (the backend adds new ids and removes missing ones;
 * only people who follow the circle's creator can be added).
 */
export const addGroupMembers = async (
  groupId: number,
  userIds: number[],
): Promise<void> => {
  const token = localStorage.getItem("authToken");
  await axios.post(
    `${API_URL}/api/member`,
    { groupId, userIds },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
      },
    },
  );
};
