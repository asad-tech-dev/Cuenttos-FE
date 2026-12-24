import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Cuentto } from "@/types/cuentto";
import { fetchMyCuenttos, fetchVisibleCuenttosOf } from "@/lib/api/cuentto";
import {
  fetchUserProfile,
  fetchUserFollowers,
  fetchUserFollowings,
  FollowUser,
  UserProfile,
} from "@/lib/api/profile";
import { getAccessToken } from "@/lib/api/client";
import { readTokenClaims } from "@/lib/api/auth";
import { Relationship } from "../types";

/** Sets `isFollowing` on the user with `id` in a follow list. */
const withFollowStatus =
  (id: number, status: boolean) =>
  (users: FollowUser[]): FollowUser[] =>
    users.map((u) => (u.id === id ? { ...u, isFollowing: status } : u));

/**
 * Loads everything a profile page shows — the user, their cuenttos, followers
 * and followings — and the signed-in user's follow status with them. Reloads
 * when the profile changes or after a follow change.
 */
export function useProfileData(
  profileUserId: number | null,
  isSelf: boolean,
  currentUserId: number | null,
) {
  // User Profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);

  // Cuenttos (About tab) state
  const [cuenttos, setCuenttos] = useState<Cuentto[]>([]);
  const [cuenttosLoading, setCuenttosLoading] = useState(true);
  const [cuenttosError, setCuenttosError] = useState<string | null>(null);

  // Followers & Following state
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [followersLoading, setFollowersLoading] = useState(false);

  const [followings, setFollowings] = useState<FollowUser[]>([]);
  const [followingsLoading, setFollowingsLoading] = useState(false);

  // Follow status with the profile's owner (other people's profiles only).
  // Derived from their followers list; "pending" is only known after a
  // request is sent from this page.
  const [relationship, setRelationship] = useState<Relationship | null>(null);
  // Bumped after a follow change so the profile's lists reload.
  const [reloadKey, setReloadKey] = useState(0);

  // Opening a different person's profile starts fresh; a reload after a
  // follow change keeps what is already shown.
  const loadedUserRef = useRef<number | null>(null);
  useEffect(() => {
    setRelationship(null);
  }, [profileUserId]);

  // Load User Profile, Cuenttos, and initial counts (again for another
  // person's profile, or after a follow change)
  useEffect(() => {
    const userId = profileUserId;
    if (userId != null) {
      const isNewProfile = loadedUserRef.current !== userId;
      loadedUserRef.current = userId;
      if (isNewProfile) setUserLoading(true);
      // Fetch user profile info
      fetchUserProfile(userId)
        .then((data) => setUserProfile(data))
        .catch((err) => {
          console.error("Failed to load user profile:", err);
          // The token fallback below describes the signed-in user, so it only
          // applies to your own profile.
          if (!isSelf) {
            setProfileMissing(true);
            return;
          }
          const token = getAccessToken();
          if (token) {
            try {
              const userName = readTokenClaims(token).userName as string;
              setUserProfile({
                id: userId,
                username: userName || "User",
                profileName: userName || "User",
              });
            } catch {
              // ignore
            }
          }
        })
        .finally(() => setUserLoading(false));

      // Fetch the profile's cuenttos: all of your own, or — for someone
      // else — only the ones you're allowed to see.
      setCuenttosLoading(true);
      setCuenttosError(null);
      (isSelf ? fetchMyCuenttos() : fetchVisibleCuenttosOf(userId))
        .then((data) => setCuenttos(data))
        .catch((err: unknown) => {
          const message =
            axios.isAxiosError(err) && err.response?.data?.message
              ? err.response.data.message
              : isSelf
                ? "Could not load your cuenttos. Please try again."
                : "Could not load cuenttos. Please try again.";
          setCuenttosError(message);
        })
        .finally(() => setCuenttosLoading(false));

      // Fetch follower & following initial counts
      setFollowersLoading(true);
      fetchUserFollowers(userId)
        .then((data) => {
          setFollowers(data);
          if (!isSelf) {
            const followsThem = data.some((u) => u.id === currentUserId);
            setRelationship((prev) =>
              followsThem ? "following" : prev === "pending" ? "pending" : "none",
            );
          }
        })
        .catch(() => {})
        .finally(() => setFollowersLoading(false));

      setFollowingsLoading(true);
      fetchUserFollowings(userId)
        .then((data) => {
          setFollowings(data);
        })
        .catch(() => {})
        .finally(() => setFollowingsLoading(false));
    } else {
      setUserLoading(false);
      setCuenttosLoading(false);
    }
  }, [profileUserId, isSelf, currentUserId, reloadKey]);

  /** Records a follow change on this profile and reloads its lists. */
  const changeRelationship = (next: Relationship) => {
    setRelationship(next);
    setReloadKey((k) => k + 1);
  };

  const removeCuentto = (id: number) =>
    setCuenttos((prev) => prev.filter((c) => c.id !== id));

  const setFollowerStatus = (id: number, status: boolean) =>
    setFollowers(withFollowStatus(id, status));

  const setFollowingStatus = (id: number, status: boolean) =>
    setFollowings(withFollowStatus(id, status));

  return {
    userProfile,
    userLoading,
    profileMissing,
    cuenttos,
    cuenttosLoading,
    cuenttosError,
    removeCuentto,
    followers,
    followersLoading,
    setFollowerStatus,
    followings,
    followingsLoading,
    setFollowingStatus,
    relationship,
    changeRelationship,
  };
}
