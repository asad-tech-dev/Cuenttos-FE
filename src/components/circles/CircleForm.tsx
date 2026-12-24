"use client";

import { useState } from "react";
import axios from "axios";
import { Smile } from "lucide-react";
import { SheetTitle } from "@/components/ui/sheet";
import VioletButton from "@/components/buttons/VioletButton";
import EmojiInput from "@/components/common/EmojiInput";
import { CIRCLE_EMOJI_SUGGESTIONS, toSingleEmoji } from "@/lib/emoji";
import { createGroup, updateGroup } from "@/lib/api/group";
import { Group } from "@/types/group";

interface CircleFormProps {
  /** The circle being edited; left out to create a new one. */
  circle?: Group | null;
  onSaved: (circle: Group) => void;
  onCancel: () => void;
}

const fieldClass =
  "h-[48px] w-full rounded-[8px] border border-gray-9 px-4 text-[16px] text-subtle-black placeholder-gray-7 outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-light-violet";

/**
 * Create or edit a circle: name, an optional emoji and a description. The
 * same fields, limits and look as "Create Circle" in the writing flow. Goes
 * inside a SheetContent.
 */
export default function CircleForm({
  circle,
  onSaved,
  onCancel,
}: CircleFormProps) {
  const isEdit = !!circle;
  const [name, setName] = useState(circle?.name ?? "");
  const [emoji, setEmoji] = useState(circle?.emoji ?? "");
  const [description, setDescription] = useState(circle?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (saving) return;
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const pickedEmoji = toSingleEmoji(emoji);
    if (!trimmedName) {
      setError("Please add a circle name");
      return;
    }
    if (!trimmedDescription) {
      setError("Please add a circle description");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const saved = circle
        ? await updateGroup(circle.id, {
            name: trimmedName,
            description: trimmedDescription,
            emoji: pickedEmoji,
          })
        : await createGroup({
            name: trimmedName,
            description: trimmedDescription,
            ...(pickedEmoji ? { emoji: pickedEmoji } : {}),
          });
      onSaved(saved);
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : isEdit
            ? "Could not update the circle. Please try again."
            : "Could not create the circle. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const saveOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void save();
    }
  };

  return (
    <>
      <div className="flex flex-col justify-start items-start flex-1 min-h-0">
        <p className="text-[14px] font-medium text-gray">
          {isEdit ? "Edit Circle" : "Create Circle"}
        </p>
        <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
          Choose who is part of your circle{" "}
          <br className="hidden sm:inline" />
          and share exclusive content with them
        </SheetTitle>
        <div className="flex flex-col mt-[40px] gap-6 w-full flex-1 min-h-0 overflow-y-auto overscroll-y-contain -mx-1 px-1 py-1 pb-6">
          <label className="flex flex-col gap-2 w-full shrink-0">
            <span className="text-[14px] font-medium text-subtle-black">
              Circle name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={saveOnEnter}
              placeholder="e.g. Family, Book club"
              maxLength={50}
              autoFocus
              className={fieldClass}
            />
          </label>
          <div className="flex flex-col gap-2 w-full shrink-0">
            <label
              htmlFor="circle-form-emoji"
              className="text-[14px] font-medium text-subtle-black"
            >
              Emoji <span className="font-normal text-gray">(optional)</span>
            </label>
            <div className="flex flex-row items-start gap-3">
              <div className="relative shrink-0">
                <EmojiInput
                  id="circle-form-emoji"
                  value={emoji}
                  onChange={setEmoji}
                  onKeyDown={saveOnEnter}
                  inputMode="text"
                  aria-describedby="circle-form-emoji-hint"
                  className={`${fieldClass} !w-[56px] !px-0 text-center text-[24px] caret-transparent cursor-pointer`}
                />
                {!emoji && (
                  <Smile
                    size={22}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-7 pointer-events-none"
                  />
                )}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {CIRCLE_EMOJI_SUGGESTIONS.map((option) => {
                  const isSelected = emoji === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-label={`Use ${option}`}
                      aria-pressed={isSelected}
                      onClick={() => setEmoji(isSelected ? "" : option)}
                      className={`w-[40px] h-[40px] flex items-center justify-center rounded-[8px] text-[20px] cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-light-violet ring-1 ring-violet"
                          : "hover:bg-gray-6"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
            <p id="circle-form-emoji-hint" className="text-[12px] text-gray">
              Pick one above or type an emoji. Only emojis are allowed.
            </p>
          </div>
          <label className="flex flex-col gap-2 w-full shrink-0">
            <span className="text-[14px] font-medium text-subtle-black">
              Description
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this circle about?"
              rows={3}
              maxLength={200}
              className={`${fieldClass} !h-auto py-3 resize-none`}
            />
          </label>
          {error && <p className="text-red-400 w-full text-left">{error}</p>}
        </div>
      </div>
      <div className="flex flex-row justify-end items-center gap-6">
        <button
          type="button"
          className="text-violet text-[14px] font-medium cursor-pointer"
          onClick={onCancel}
        >
          cancel
        </button>
        <VioletButton
          text={isEdit ? "Save" : "Create Circle"}
          className={isEdit ? "w-[87px]" : "w-[124px]"}
          loading={saving}
          type="button"
          onClick={save}
        />
      </div>
    </>
  );
}
