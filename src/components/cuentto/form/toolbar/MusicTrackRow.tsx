import { Pause } from "lucide-react";
import { PlayIcon } from "@/components/icons";
import { DEFAULT_AVATAR, uploadUrl } from "@/lib/media";
import { Music } from "@/types/music";

interface MusicTrackRowProps {
  music: Music;
  /** The last row has no divider under it. */
  isLast: boolean;
  isPlaying: boolean;
  /** The song's length, once read (see useMusicLibrary). */
  duration?: string;
  /** The library's cover art has loaded; until then a placeholder pulses. */
  imageLoaded: boolean;
  onImageLoaded: () => void;
  onSelect: () => void;
  onTogglePlay: () => void;
}

/** One song in the music library: cover with play/pause, name and length. */
export default function MusicTrackRow({
  music,
  isLast,
  isPlaying,
  duration,
  imageLoaded,
  onImageLoaded,
  onSelect,
  onTogglePlay,
}: MusicTrackRowProps) {
  return (
    <div
      // The line break and indent inside this class string are part of the
      // rendered class attribute; keep them as they are.
      className={`flex flex-row justify-between items-center w-full pt-[14px]
                            ${
                              !isLast
                                ? "border-b border-light-gray pb-[25px]"
                                : "border-none"
                            }`}
      onClick={onSelect}
    >
      <div className="flex flex-row items-center gap-4 sm:gap-[30px] min-w-0">
        <div className="relative cursor-pointer shrink-0" onClick={onTogglePlay}>
          {!imageLoaded && (
            <div className="w-[56px] h-[56px] rounded-[8px] bg-gray-6 animate-pulse absolute"></div>
          )}
          <img
            src={music.albumArt ? uploadUrl(music.albumArt) : DEFAULT_AVATAR}
            alt="music cover"
            width={56}
            height={56}
            className={`w-[56px] h-[56px] rounded-[8px] object-cover object-center transition-opacity duration-500 ease-in ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            style={{ filter: "blur(0.7px)" }}
            onLoad={() => setTimeout(onImageLoaded, 500)}
          />
          <div className="w-[29px] h-[29px] absolute z-1000 rounded-full flex justify-center items-center border-[1px] border-white cursor-pointer top-3.5 right-3.5">
            {isPlaying ? (
              <Pause
                size={18}
                stroke="none"
                className="fill-current text-white"
              />
            ) : (
              <PlayIcon
                width={12}
                height={12}
                className="cursor-pointer text-white"
              />
            )}
          </div>
        </div>
        <div className="flex flex-col min-w-0">
          <p className="text-[18px] font-normal text-dark-violet truncate">
            {music.name}
          </p>
          <p className="text-[14px] font-medium text-gray-8 truncate">
            {music.artist}
          </p>
        </div>
      </div>
      <p className="text-[18px] font-normal text-dark-violet shrink-0 pl-3">
        {duration}
      </p>
    </div>
  );
}
