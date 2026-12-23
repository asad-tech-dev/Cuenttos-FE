import { useState } from "react";
import { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { hasShareAudience } from "@/lib/shareAudience";
import { Cuentto } from "@/types/cuentto";
import { Group } from "@/types/group";
import { ShareValue } from "../cuenttoFormTypes";

interface UseShareSelectionOptions {
  initialData?: Partial<Cuentto>;
  groups: Group[];
  groupsLoaded: boolean;
  innerCircleGroup?: Group;
  watch: UseFormWatch<CuenttoCreateData>;
  setValue: UseFormSetValue<CuenttoCreateData>;
}

/**
 * The audience picked in the share options, and whether it is enough to
 * share with.
 */
export function useShareSelection({
  initialData,
  groups,
  groupsLoaded,
  innerCircleGroup,
  watch,
  setValue,
}: UseShareSelectionOptions) {
  // The user has changed the share options. Until then the list shows a
  // default when the form has no audience yet; afterwards it shows exactly
  // what they picked — including nothing.
  const [shareTouched, setShareTouched] = useState(false);

  const initialShareSelection: ShareValue[] = (() => {
    if (!initialData) return ["all"];
    if (initialData.isSelfShared) return ["self"];
    const values: ShareValue[] = [];
    if (initialData.isPublic) values.push("all");
    if (initialData.groupIds && initialData.groupIds.length > 0)
      values.push(...initialData.groupIds);
    if (values.length > 0) return values;
    return innerCircleGroup ? [innerCircleGroup.id] : ["all"];
  })();

  // What the share options show when they (re)mount — the form's current
  // choice, so leaving the list (e.g. to create a circle) doesn't reset it.
  const shareIsSelf = watch("isSelfShared");
  const shareIsPublic = watch("isPublic");
  const shareGroupIds = watch("groupIds");
  const currentShareSelection: ShareValue[] = (() => {
    if (shareIsSelf) return ["self"];
    const values: ShareValue[] = [
      ...(shareIsPublic ? ["all"] : []),
      ...(shareGroupIds ?? []),
    ];
    return values.length > 0 || shareTouched ? values : initialShareSelection;
  })();
  // Share stays disabled until at least one audience is picked.
  const canShare = hasShareAudience(
    shareTouched
      ? {
          isSelfShared: shareIsSelf,
          isPublic: shareIsPublic,
          groupIds: shareGroupIds,
        }
      : {
          isSelfShared: currentShareSelection.includes("self"),
          isPublic: currentShareSelection.includes("all"),
          groupIds: currentShareSelection,
        },
    groupsLoaded ? groups.map((g) => g.id) : undefined,
  );

  const handleShareChange = (values: ShareValue[]) => {
    setShareTouched(true);
    const isSelfShared = values.includes("self");
    const isPublic = !isSelfShared && values.includes("all");
    const groupIds = isSelfShared
      ? []
      : values.filter((v): v is number => typeof v === "number");
    setValue("isSelfShared", isSelfShared);
    setValue("isPublic", isPublic);
    setValue("groupIds", groupIds);
  };

  return { currentShareSelection, canShare, handleShareChange };
}
