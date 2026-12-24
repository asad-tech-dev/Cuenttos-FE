import { useCallback, useEffect, useState } from "react";
import { UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { getCurrentUserId } from "@/lib/api/auth";
import { fetchGroups } from "@/lib/api/group";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Group } from "@/types/group";

/**
 * Loads the circles the user created (the ones they can share to) and,
 * when nothing else is picked, shares with their Inner Circle by default.
 */
export function useUserCircles(
  getValues: UseFormGetValues<CuenttoCreateData>,
  setValue: UseFormSetValue<CuenttoCreateData>,
) {
  const [groups, setGroups] = useState<Group[]>([]);
  // The user's circles have loaded, so a group id not among them is stale.
  const [groupsLoaded, setGroupsLoaded] = useState(false);

  const innerCircleGroup = groups.find((g) => g.default);

  const loadGroups = useCallback(async () => {
    try {
      const data = await fetchGroups();
      const userId = getCurrentUserId();
      setGroups(
        userId !== null ? data.filter((g) => g.createdBy === userId) : [],
      );
      setGroupsLoaded(true);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (!innerCircleGroup) return;
    const currentGroupIds = getValues("groupIds");
    const isPublic = getValues("isPublic");
    const isSelfShared = getValues("isSelfShared");
    if (
      (!currentGroupIds || currentGroupIds.length === 0) &&
      !isPublic &&
      !isSelfShared
    ) {
      setValue("groupIds", [innerCircleGroup.id]);
    }
  }, [innerCircleGroup, getValues, setValue]);

  return { groups, setGroups, groupsLoaded, loadGroups, innerCircleGroup };
}
