import { Dispatch, KeyboardEvent, SetStateAction, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { createGroup } from "@/lib/api/group";
import { toSingleEmoji } from "@/lib/emoji";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Group } from "@/types/group";
import { ShareView } from "../cuenttoFormTypes";

interface UseCreateCircleOptions {
  getValues: UseFormGetValues<CuenttoCreateData>;
  setValue: UseFormSetValue<CuenttoCreateData>;
  setGroups: Dispatch<SetStateAction<Group[]>>;
}

/** State and actions of the share drawer's "Create New Circle" screens. */
export interface CreateCircleState {
  shareView: ShareView;
  createdCircle: Group | null;
  circleName: string;
  setCircleName: (value: string) => void;
  circleEmoji: string;
  setCircleEmoji: (value: string) => void;
  circleDescription: string;
  setCircleDescription: (value: string) => void;
  circleError: string | null;
  creatingCircle: boolean;
  openCreateCircle: () => void;
  closeCreateCircle: () => void;
  handleCreateCircle: () => Promise<void>;
  submitCircleOnEnter: (e: KeyboardEvent<HTMLInputElement>) => void;
}

/**
 * Drives creating a circle from the share drawer. "Create New Circle" is two
 * screens, as in the mobile app: the circle's details, then (once it exists)
 * an optional step to add people to it.
 */
export function useCreateCircle({
  getValues,
  setValue,
  setGroups,
}: UseCreateCircleOptions): CreateCircleState {
  // "Create New Circle" view inside the share drawer.
  const [shareView, setShareView] = useState<ShareView>("options");
  const [createdCircle, setCreatedCircle] = useState<Group | null>(null);
  const [circleName, setCircleName] = useState("");
  const [circleEmoji, setCircleEmoji] = useState("");
  const [circleDescription, setCircleDescription] = useState("");
  const [circleError, setCircleError] = useState<string | null>(null);
  const [creatingCircle, setCreatingCircle] = useState(false);

  const submitCircleOnEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCreateCircle();
    }
  };

  const openCreateCircle = () => setShareView("createCircle");

  const closeCreateCircle = () => {
    setShareView("options");
    setCreatedCircle(null);
    setCircleName("");
    setCircleEmoji("");
    setCircleDescription("");
    setCircleError(null);
  };

  const handleCreateCircle = async () => {
    const name = circleName.trim();
    const circleDesc = circleDescription.trim();
    const emoji = toSingleEmoji(circleEmoji);
    if (!name) {
      setCircleError("Please add a circle name");
      return;
    }
    if (!circleDesc) {
      setCircleError("Please add a circle description");
      return;
    }
    try {
      setCreatingCircle(true);
      setCircleError(null);
      const group = await createGroup({
        name,
        description: circleDesc,
        ...(emoji ? { emoji } : {}),
      });
      setGroups((prev) => [...prev, group]);
      // Share with the new circle straight away. "My Journal" can't be
      // combined with circles, so it gives way.
      const keptGroupIds = getValues("isSelfShared")
        ? []
        : (getValues("groupIds") ?? []);
      setValue("isSelfShared", false);
      setValue("groupIds", [...keptGroupIds, group.id]);
      setCircleName("");
      setCircleEmoji("");
      setCircleDescription("");
      setCreatedCircle(group);
      setShareView("circleMembers");
      toast.success("Circle created");
    } catch (err: unknown) {
      setCircleError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ||
              "Could not create the circle. Please try again."
          : "Could not create the circle. Please try again.",
      );
    } finally {
      setCreatingCircle(false);
    }
  };

  return {
    shareView,
    createdCircle,
    circleName,
    setCircleName,
    circleEmoji,
    setCircleEmoji,
    circleDescription,
    setCircleDescription,
    circleError,
    creatingCircle,
    openCreateCircle,
    closeCreateCircle,
    handleCreateCircle,
    submitCircleOnEnter,
  };
}
