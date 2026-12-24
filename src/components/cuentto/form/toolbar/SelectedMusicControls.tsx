import Image from "next/image";
import { Pause } from "lucide-react";
import { CloseIcon, MusicIcon, PlayIcon } from "@/components/icons";
import { SheetTrigger } from "@/components/ui/sheet";
import { MusicSelection } from "../hooks/useMusicSelection";

interface SelectedMusicControlsProps {
  isAuthed: boolean;
  /** Writing from a prompt picked on Think. */
  isPromptFlow: boolean;
  music: MusicSelection;
  /** Called when the music library is opened. */
  onBrowse: () => void;
}

/**
 * The toolbar's music controls: the selected song (or the button that opens
 * the library), play/pause and remove. Must render inside the music `Sheet`.
 */
export default function SelectedMusicControls({
  isAuthed,
  isPromptFlow,
  music,
  onBrowse,
}: SelectedMusicControlsProps) {
  const { selectedMusic, playingMusicId, togglePlayPause, removeMusic } = music;

  return (
    <div
      className="flex flex-row items-center gap-[15px]"
      data-music-control
    >
      {/* Guests (writing from a shared prompt) can't add music: they
          see the prompt's song, but it doesn't open the library.
          Nor does the song's name when writing from a Think prompt. */}
      {!isAuthed || (isPromptFlow && selectedMusic) ? (
        selectedMusic && (
          <span className="w-fit px-4 h-[32px] rounded-[100px] bg-white border border-violet flex flex-row justify-center items-center gap-[10px]">
            <MusicIcon width={9} height={13} className="text-violet" />
            <p className="text-[14px] font-medium text-violet">
              {selectedMusic.name}
            </p>
          </span>
        )
      ) : (
        <SheetTrigger asChild>
          <button type="button" onClick={onBrowse}>
            {selectedMusic ? (
              <span className="w-fit px-4 h-[32px] rounded-[100px] cursor-pointer bg-white border border-violet flex flex-row justify-center items-center gap-[10px]">
                <MusicIcon
                  width={9}
                  height={13}
                  className="cursor-pointer text-violet"
                />
                <p className="text-[14px] font-medium text-violet">
                  {selectedMusic.name}
                </p>
              </span>
            ) : (
              <Image
                src="/media.svg"
                alt="Music Icon"
                width={24}
                height={24}
                className="cursor-pointer"
              />
            )}
          </button>
        </SheetTrigger>
      )}
      {selectedMusic && (
        <>
          <div
            className="w-[20px] h-[20px] flex justify-center rounded-full border-[2px] border-violet cursor-pointer items-center"
            onClick={() =>
              togglePlayPause(selectedMusic.id, selectedMusic.musicFile)
            }
          >
            {playingMusicId === selectedMusic.id ? (
              <Pause
                size={10}
                stroke="none"
                className="fill-current text-violet"
              />
            ) : (
              <PlayIcon
                width={7}
                height={7}
                className="cursor-pointer text-violet"
              />
            )}
          </div>
          {!isPromptFlow && (
            <CloseIcon
              width={14}
              height={14}
              className="cursor-pointer text-red animate-none"
              onClick={removeMusic}
            />
          )}
        </>
      )}
    </div>
  );
}
