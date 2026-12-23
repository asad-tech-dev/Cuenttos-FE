import { Smile } from "lucide-react";
import VioletButton from "@/components/buttons/VioletButton";
import EmojiInput from "@/components/common/EmojiInput";
import { SheetTitle } from "@/components/ui/sheet";
import { CIRCLE_EMOJI_SUGGESTIONS } from "@/lib/emoji";
import { CreateCircleState } from "../hooks/useCreateCircle";

const circleFieldClass =
  "h-[48px] w-full rounded-[8px] border border-gray-9 px-4 text-[16px] text-subtle-black placeholder-gray-7 outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-light-violet";

interface CreateCircleStepProps {
  circle: CreateCircleState;
}

/** The share drawer's first "Create New Circle" screen: the circle's details. */
export default function CreateCircleStep({ circle }: CreateCircleStepProps) {
  const {
    circleName,
    setCircleName,
    circleEmoji,
    setCircleEmoji,
    circleDescription,
    setCircleDescription,
    circleError,
    creatingCircle,
    closeCreateCircle,
    handleCreateCircle,
    submitCircleOnEnter,
  } = circle;

  return (
    <>
      <div className="flex flex-col justify-start items-start flex-1 min-h-0">
        <p className="text-[14px] font-medium text-gray">Create Circle</p>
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
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              onKeyDown={submitCircleOnEnter}
              placeholder="e.g. Family, Book club"
              maxLength={50}
              autoFocus
              className={circleFieldClass}
            />
          </label>
          <div className="flex flex-col gap-2 w-full shrink-0">
            <label
              htmlFor="circle-emoji"
              className="text-[14px] font-medium text-subtle-black"
            >
              Emoji{" "}
              <span className="font-normal text-gray">(optional)</span>
            </label>
            <div className="flex flex-row items-start gap-3">
              <div className="relative shrink-0">
                <EmojiInput
                  id="circle-emoji"
                  value={circleEmoji}
                  onChange={setCircleEmoji}
                  onKeyDown={submitCircleOnEnter}
                  inputMode="text"
                  aria-describedby="circle-emoji-hint"
                  className={`${circleFieldClass} !w-[56px] !px-0 text-center text-[24px] caret-transparent cursor-pointer`}
                />
                {!circleEmoji && (
                  <Smile
                    size={22}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-7 pointer-events-none"
                  />
                )}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {CIRCLE_EMOJI_SUGGESTIONS.map((emoji) => {
                  const isSelected = circleEmoji === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`Use ${emoji}`}
                      aria-pressed={isSelected}
                      onClick={() => setCircleEmoji(isSelected ? "" : emoji)}
                      className={`w-[40px] h-[40px] flex items-center justify-center rounded-[8px] text-[20px] cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-light-violet ring-1 ring-violet"
                          : "hover:bg-gray-6"
                      }`}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            </div>
            <p id="circle-emoji-hint" className="text-[12px] text-gray">
              Pick one above or type an emoji. Only emojis are allowed.
            </p>
          </div>
          <label className="flex flex-col gap-2 w-full shrink-0">
            <span className="text-[14px] font-medium text-subtle-black">
              Description
            </span>
            <textarea
              value={circleDescription}
              onChange={(e) => setCircleDescription(e.target.value)}
              placeholder="What is this circle about?"
              rows={3}
              maxLength={200}
              className={`${circleFieldClass} !h-auto py-3 resize-none`}
            />
          </label>
          {circleError && (
            <p className="text-red-400 w-full text-left">{circleError}</p>
          )}
        </div>
      </div>
      <div className="flex flex-row justify-end items-center gap-6">
        <p
          className="text-violet text-[14px] font-medium cursor-pointer"
          onClick={closeCreateCircle}
        >
          cancel
        </p>
        <VioletButton
          text="Create Circle"
          className="w-[124px]"
          loading={creatingCircle}
          type="button"
          onClick={handleCreateCircle}
        />
      </div>
    </>
  );
}
