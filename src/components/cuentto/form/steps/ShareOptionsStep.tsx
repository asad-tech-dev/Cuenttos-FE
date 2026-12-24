import { BaseSyntheticEvent } from "react";
import { CircleAlert, Plus } from "lucide-react";
import VioletButton from "@/components/buttons/VioletButton";
import EmptyInnerCircleNotice from "@/components/circles/EmptyInnerCircleNotice";
import CustomRadioButtonGroup from "@/components/common/CustomRadioButtonGroup";
import { SheetTitle } from "@/components/ui/sheet";
import { Group } from "@/types/group";
import { ShareValue } from "../cuenttoFormTypes";

interface ShareOptionsStepProps {
  isEdit: boolean;
  isAuthed: boolean;
  /** Circles the user created, shared to as options after My Journal. */
  groups: Group[];
  innerCircleGroup?: Group;
  /** Changes when the list must remount to show a new default selection. */
  guestShareDefaultKey: number;
  currentShareSelection: ShareValue[];
  onShareChange: (values: ShareValue[]) => void;
  canShare: boolean;
  /** Publishing failed with this message. */
  error: string | null;
  loading: boolean;
  onCreateCircle: () => void;
  onPrevious: () => void;
  /** Receives the click event, so the form's submit handler can stop it. */
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
}

/** Step 3: choose who to share the Cuentto with, then share (or save). */
export default function ShareOptionsStep({
  isEdit,
  isAuthed,
  groups,
  innerCircleGroup,
  guestShareDefaultKey,
  currentShareSelection,
  onShareChange,
  canShare,
  error,
  loading,
  onCreateCircle,
  onPrevious,
  onSubmit,
}: ShareOptionsStepProps) {
  return (
    <>
      <div className="flex flex-col justify-start items-start flex-1 min-h-0">
        <p className="text-[14px] font-medium text-gray">Share</p>
        <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
          Select with who to share your <br></br>Cuentto:
        </SheetTitle>
        {/* The list takes its natural height and only scrolls once it
            runs out of room, so "Create new circle" always sits right
            under the last option and stays visible. */}
        <div className="flex flex-col mt-[40px] gap-4 w-full justify-start min-h-0 overflow-y-auto overscroll-y-contain -mx-1 px-1 py-1">
          <CustomRadioButtonGroup
            key={`share-radio-${innerCircleGroup?.id ?? "none"}-${guestShareDefaultKey}`}
            className="flex flex-col gap-4 w-full justify-start"
            onChange={onShareChange}
            options={[
              { value: "all", label: "Public" },
              ...(innerCircleGroup
                ? [
                    {
                      value: innerCircleGroup.id,
                      label: innerCircleGroup.name,
                    },
                  ]
                : []),
              {
                value: "self",
                label: "My Journal",
              },
              ...groups
                .filter((group) => group.id !== innerCircleGroup?.id)
                .map((group) => ({
                  value: group.id,
                  label: group.name,
                })),
            ]}
            defaultValue={currentShareSelection}
            exclusiveValues={["self"]}
          />
        </div>
        {/* Warns when the picked Inner Circle has nobody in it, and
            offers to add whoever shared the prompt with them. */}
        {isAuthed && innerCircleGroup && (
          <EmptyInnerCircleNotice
            circle={innerCircleGroup}
            selected={currentShareSelection.includes(innerCircleGroup.id)}
          />
        )}
        {/* Creating a circle needs an account; guests sharing from a
            prompt link log in at Share instead. */}
        {isAuthed && (
          <div className="w-full shrink-0 mt-3 pt-3 border-t border-light-gray">
            <button
              type="button"
              onClick={onCreateCircle}
              className="flex items-center gap-4 p-2 rounded cursor-pointer text-violet text-[16px] font-medium transition-colors hover:bg-light-violet/40"
            >
              <span className="w-5 h-5 rounded-full border border-dashed border-violet flex items-center justify-center">
                <Plus size={12} strokeWidth={2.5} />
              </span>
              Create new circle
            </button>
          </div>
        )}
        {error && <p className="text-red-400 w-full text-left">{error}</p>}
      </div>
      {/* Shown while Share is disabled, so it's clear why. */}
      <p
        id="share-audience-hint"
        role="status"
        aria-live="polite"
        className={`w-full text-[14px] text-red-400 items-start gap-2 ${
          canShare ? "hidden" : "flex"
        }`}
      >
        {!canShare && (
          <>
            <CircleAlert size={16} aria-hidden className="shrink-0 mt-[2px]" />
            {isEdit
              ? "Please select at least one option to save your changes."
              : "Please select at least one option to share your Cuentto."}
          </>
        )}
      </p>
      <div className="flex flex-row justify-end items-center gap-6">
        <p
          className="text-violet text-[14px] font-medium cursor-pointer"
          onClick={onPrevious}
        >
          previous step
        </p>
        <VioletButton
          text={isEdit ? "Save" : "Share"}
          className="w-[87px]"
          loading={loading}
          disabled={!canShare}
          title={canShare ? undefined : "Select who to share with"}
          aria-describedby={canShare ? undefined : "share-audience-hint"}
          type="submit"
          onClick={onSubmit}
        />
      </div>
    </>
  );
}
