"use client";

import { RefObject } from "react";
import { Pause } from "lucide-react";
import { MusicIcon, PlayIcon } from "@/components/icons";
import { musicUrl } from "@/lib/media";
import { Cuentto } from "@/types/cuentto";

interface BackgroundMusicControlProps {
  music: NonNullable<Cuentto["music"]>;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPlayingChange: (playing: boolean) => void;
}

/** Song name pill, play/pause toggle and looping `<audio>` for a cuentto. */
export default function BackgroundMusicControl({
  music,
  audioRef,
  isPlaying,
  onTogglePlay,
  onPlayingChange,
}: BackgroundMusicControlProps) {
  return (
    <div className="flex flex-row items-center gap-[14px]">
      <span className="w-fit px-4 h-[32px] rounded-[100px] bg-gray-6 flex flex-row justify-center items-center gap-[10px]">
        <MusicIcon
          width={9}
          height={13}
          className="cursor-pointer text-black"
        />
        <p className="text-[14px] font-medium text-black">
          {music.name}
        </p>
      </span>
      <div
        data-play-toggle
        className="w-[20px] h-[20px] flex justify-center rounded-full border-[2px] border-violet cursor-pointer items-center"
        onClick={onTogglePlay}
      >
        {isPlaying ? (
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

      <audio
        ref={audioRef}
        src={musicUrl(music.musicFile)}
        loop
        preload="auto"
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
      />
    </div>
  );
}
