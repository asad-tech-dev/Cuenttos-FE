"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import CircleMembers from "./CircleMembers";
import CircleForm from "./CircleForm";
import { deleteGroup, fetchGroupDetail } from "@/lib/api/group";
import { CirclePerson, Group } from "@/types/group";

export type CircleSheetState =
  | { kind: "create" }
  | { kind: "edit"; circle: Group }
  /** `isNew`: straight after creating it, so it starts with nobody in it. */
  | { kind: "members"; circle: Group; isNew?: boolean }
  | { kind: "delete"; circle: Group }
  | null;

interface CircleSheetsProps {
  state: CircleSheetState;
  setState: (state: CircleSheetState) => void;
  /** A circle was created, edited or had its members changed. */
  onChanged: () => void;
  /** A circle was deleted. */
  onDeleted?: (circle: Group) => void;
}

const SHEET_CLASS =
  "bg-white flex flex-col justify-between border-none !max-w-none !w-full md:!w-[588px] border-l px-6 py-10 sm:px-[50px] sm:py-[60px] border-light-gray";

/** Loads who is in a circle, then shows the member picker for it. */
function ManageMembers({
  circle,
  onDone,
  onCancel,
}: {
  circle: Group;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [members, setMembers] = useState<CirclePerson[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchGroupDetail(circle.id)
      .then((detail) => {
        if (active) setMembers(detail.members.map((m) => m.user));
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [circle.id]);

  if (failed) {
    return (
      <>
        <div className="flex flex-col gap-3">
          <SheetTitle className="text-[22px] font-normal text-subtle-black">
            Couldn&apos;t load this circle
          </SheetTitle>
          <SheetDescription className="text-[14px] text-gray">
            Its members couldn&apos;t be loaded, so nothing was changed. Please
            try again in a moment.
          </SheetDescription>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="text-violet text-[14px] font-medium cursor-pointer"
          >
            close
          </button>
        </div>
      </>
    );
  }

  if (!members) {
    return (
      <div className="flex flex-col gap-3" aria-label="Loading members">
        <SheetTitle className="sr-only">Loading members</SheetTitle>
        <div className="h-4 w-32 rounded bg-light-gray/60 animate-pulse" />
        <div className="h-7 w-72 rounded bg-light-gray/60 animate-pulse" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2">
            <div className="w-[36px] h-[36px] rounded-full bg-light-gray/60 animate-pulse" />
            <div className="h-3 w-32 rounded bg-light-gray/60 animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <CircleMembers
      group={circle}
      initialMembers={members}
      onDone={onDone}
      onCancel={onCancel}
    />
  );
}

/**
 * The sheets and dialog behind every circle action: create (then pick its
 * members, as on mobile), edit, manage members and delete.
 */
export default function CircleSheets({
  state,
  setState,
  onChanged,
  onDeleted,
}: CircleSheetsProps) {
  const [deleting, setDeleting] = useState(false);
  const close = () => setState(null);

  const sheetOpen =
    state?.kind === "create" ||
    state?.kind === "edit" ||
    state?.kind === "members";

  const handleDelete = async () => {
    if (state?.kind !== "delete" || deleting) return;
    const circle = state.circle;
    setDeleting(true);
    try {
      await deleteGroup(circle.id);
      toast.success(`${circle.name} deleted`);
      setState(null);
      onDeleted?.(circle);
    } catch (err: unknown) {
      toast.error(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Could not delete the circle. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={(open) => !open && close()}>
        <SheetContent className={SHEET_CLASS}>
          {state?.kind === "create" && (
            <CircleForm
              onCancel={close}
              onSaved={(circle) => {
                toast.success("Circle created");
                onChanged();
                setState({ kind: "members", circle, isNew: true });
              }}
            />
          )}
          {state?.kind === "edit" && (
            <CircleForm
              key={state.circle.id}
              circle={state.circle}
              onCancel={close}
              onSaved={() => {
                toast.success("Circle updated");
                onChanged();
                close();
              }}
            />
          )}
          {state?.kind === "members" &&
            (state.isNew ? (
              <CircleMembers
                key={`new-${state.circle.id}`}
                group={state.circle}
                onDone={() => {
                  onChanged();
                  close();
                }}
                onCancel={close}
              />
            ) : (
              <ManageMembers
                key={state.circle.id}
                circle={state.circle}
                onDone={() => {
                  onChanged();
                  close();
                }}
                onCancel={close}
              />
            ))}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={state?.kind === "delete"}
        onOpenChange={(open) => {
          if (!open && !deleting) close();
        }}
        title="Delete circle?"
        description={
          state?.kind === "delete" ? (
            <>
              This will permanently delete{" "}
              <span className="font-semibold text-subtle-black">
                “{state.circle.name}”
              </span>
              . Its members will lose access to it. The Cuenttos shared
              with it aren&apos;t deleted.
            </>
          ) : null
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
