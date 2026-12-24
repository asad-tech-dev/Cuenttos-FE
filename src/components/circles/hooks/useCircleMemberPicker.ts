import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { CirclePerson, Group } from "@/types/group";
import { addGroupMembers } from "@/lib/api/group";
import {
  FollowUser,
  fetchReferrer,
  fetchUserFollowers,
} from "@/lib/api/profile";
import { getCurrentUserId } from "@/lib/api/auth";

const REFERRER_NOTE = "Shared a prompt with you";

const matches = (user: FollowUser, query: string) =>
  user.username.toLowerCase().includes(query) ||
  (user.profileName ?? "").toLowerCase().includes(query);

interface UseCircleMemberPickerOptions {
  group: Group;
  /** Called after saving, or right away when nothing needs saving. */
  onDone: () => void;
  /** The people already in the circle when editing it; undefined if new. */
  initialMembers?: CirclePerson[];
}

/**
 * State behind the circle member picker: loads your followers (and whoever
 * referred you), filters them by the search, tracks who is ticked and saves
 * the picked members.
 */
export function useCircleMemberPicker({
  group,
  onDone,
  initialMembers,
}: UseCircleMemberPickerOptions) {
  const isEditing = initialMembers !== undefined;
  const initialIds = useMemo(
    () => (initialMembers ?? []).map((m) => m.id),
    [initialMembers],
  );
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [referrer, setReferrer] = useState<FollowUser | null>(null);
  const [loadingFollowers, setLoadingFollowers] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>(initialIds);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId === null) {
      setLoadingFollowers(false);
      return;
    }
    let active = true;
    // The referrer lookup is a bonus: if it fails the list is just followers.
    Promise.allSettled([fetchUserFollowers(userId), fetchReferrer()]).then(
      ([followersResult, referrerResult]) => {
        if (!active) return;
        if (followersResult.status === "fulfilled") {
          setFollowers(followersResult.value.filter((u) => u.id !== userId));
        } else {
          setLoadError(true);
        }
        if (
          referrerResult.status === "fulfilled" &&
          referrerResult.value &&
          referrerResult.value.id !== userId
        ) {
          setReferrer(referrerResult.value);
        }
        setLoadingFollowers(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  // The referrer first (once, even if they already follow you), then
  // followers, then anyone already in the circle who is neither.
  const people = useMemo(() => {
    const list: FollowUser[] = referrer
      ? [referrer, ...followers.filter((u) => u.id !== referrer.id)]
      : [...followers];
    const seen = new Set(list.map((u) => u.id));
    for (const member of initialMembers ?? []) {
      if (!seen.has(member.id)) {
        seen.add(member.id);
        list.push(member);
      }
    }
    return list;
  }, [followers, referrer, initialMembers]);

  const q = query.trim().toLowerCase();
  const { selected, suggested } = useMemo(() => {
    const visible = q ? people.filter((u) => matches(u, q)) : people;
    return {
      selected: visible.filter((u) => selectedIds.includes(u.id)),
      suggested: visible.filter((u) => !selectedIds.includes(u.id)),
    };
  }, [people, selectedIds, q]);

  const noteFor = (user: FollowUser) =>
    user.id === referrer?.id ? REFERRER_NOTE : undefined;

  const toggle = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );

  const selectAll = () =>
    setSelectedIds((prev) => [
      ...prev,
      ...suggested.map((u) => u.id).filter((id) => !prev.includes(id)),
    ]);

  const clearAll = () => setSelectedIds([]);

  const handleDone = async () => {
    const unchanged = isEditing
      ? selectedIds.length === initialIds.length &&
        selectedIds.every((id) => initialIds.includes(id))
      : selectedIds.length === 0;
    if (unchanged) {
      onDone();
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await addGroupMembers(group.id, selectedIds);
      toast.success(
        isEditing
          ? `${group.name} members updated`
          : `${selectedIds.length} ${selectedIds.length === 1 ? "person" : "people"} added to ${group.name}`,
      );
      onDone();
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : isEditing
            ? "Could not update the circle. Please try again."
            : "Could not add people to the circle. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    people,
    selected,
    suggested,
    selectedCount: selectedIds.length,
    loadingFollowers,
    loadError,
    query,
    setQuery,
    saving,
    error,
    noteFor,
    toggle,
    selectAll,
    clearAll,
    handleDone,
  };
}
