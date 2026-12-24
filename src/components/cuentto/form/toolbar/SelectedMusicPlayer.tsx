import { Pause } from "lucide-react";
import { CloseIcon, PlayIcon } from "@/components/icons";
import { DEFAULT_AVATAR, uploadUrl } from "@/lib/media";
import { SelectedMusic } from "../cuenttoFormTypes";
import { formatTime } from "../cuenttoFormUtils";

interface SelectedMusicPlayerProps {
  selectedMusic: SelectedMusic;
  isPlaying: boolean;
  /** Playback position, in seconds. */
  currentTime: number;
  /** Length of the loaded song, in seconds. */
  duration: number;
  onRemove: () => void;
  onTogglePlay: () => void;
}

/**
 * The picked song at the foot of the music library: cover, name, progress
 * and play/pause, with a button to remove it.
 */
export default function SelectedMusicPlayer({
  selectedMusic,
  isPlaying,
  currentTime,
  duration,
  onRemove,
  onTogglePlay,
}: SelectedMusicPlayerProps) {
  return (
    <div className="flex flex-row">
      <img
        src={
          selectedMusic.albumArt
            ? uploadUrl(selectedMusic.albumArt)
            : DEFAULT_AVATAR
        }
        alt="music cover"
        width={24}
        height={24}
        className="cursor-pointer w-[65px] rounded-tl-[4px] rounded-bl-[4px] h-[65px] object-cover object-center"
      />
      <div className=" w-full relative bg-violet-4 px-[20px] rounded-tr-[4px] rounded-br-[4px] flex justify-between">
        <CloseIcon
          width={23}
          height={23}
          className="cursor-pointer absolute -right-3 -top-3 text-red"
          onClick={onRemove}
        />
        <div className="w-full h-[6px] bg-violet-2 overflow-hidden rounded-br-[4px] absolute bottom-0 left-0">
          <div
            className="h-full bg-violet-3 transition-all"
            style={{
              width: `${(currentTime / duration) * 100}%`,
            }}
          ></div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <p className="text-[14px] font-medium text-dark-violet">
              {selectedMusic.name} - {selectedMusic.artist}
            </p>
            <span className="text-[12px] font-medium text-gray-8">
              {formatTime(currentTime)} /{" "}
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={onTogglePlay}>
            {isPlaying ? (
              <Pause
                size={26}
                stroke="none"
                className="fill-current cursor-pointer text-dark-violet"
              />
            ) : (
              <PlayIcon
                width={18}
                height={18}
                className="cursor-pointer text-dark-violet"
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
