import { UseFormRegisterReturn } from "react-hook-form";
import VioletButton from "@/components/buttons/VioletButton";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MusicLibrary } from "../hooks/useMusicLibrary";
import { MusicSelection } from "../hooks/useMusicSelection";
import MusicTrackRow from "./MusicTrackRow";
import SelectedMusicControls from "./SelectedMusicControls";
import SelectedMusicPlayer from "./SelectedMusicPlayer";

interface MusicSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which panel the sheet shows; only "music" has content. */
  sidebarContent: string;
  onBrowse: () => void;
  isAuthed: boolean;
  /** Writing from a prompt picked on Think. */
  isPromptFlow: boolean;
  music: MusicSelection;
  library: MusicLibrary;
  /** The form's hidden music field. */
  musicIdField: UseFormRegisterReturn<"musicId">;
}

/** The toolbar's music controls and the drawer for picking a song. */
export default function MusicSheet({
  open,
  onOpenChange,
  sidebarContent,
  onBrowse,
  isAuthed,
  isPromptFlow,
  music,
  library,
  musicIdField,
}: MusicSheetProps) {
  const { musics, durations, imageLoaded, markImageLoaded } = library;
  const {
    selectedMusic,
    playingMusicId,
    currentTime,
    duration,
    togglePlayPause,
    selectMusic,
    removeMusic,
  } = music;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SelectedMusicControls
        isAuthed={isAuthed}
        isPromptFlow={isPromptFlow}
        music={music}
        onBrowse={onBrowse}
      />
      <SheetContent
        data-music-control={sidebarContent === "music" ? "" : undefined}
        className="bg-white flex flex-col border-none !max-w-none !w-full md:!w-[588px] border-l px-6 py-10 sm:px-[50px] sm:py-[60px] border-light-gray overflow-hidden"
      >
        {sidebarContent === "music" && (
          <>
            <div className="flex flex-col justify-start items-start flex-1 min-h-0 w-full">
              <p className="text-[14px] font-medium text-gray">Add music</p>
              <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
                Select a background music
              </SheetTitle>
              <div className=" flex flex-col flex-1 min-h-0 mt-[40px] gap-4 w-full justify-start overflow-y-auto pr-4 ">
                {musics.map((track, index) => (
                  <MusicTrackRow
                    key={track.id}
                    music={track}
                    isLast={index === musics.length - 1}
                    isPlaying={playingMusicId === track.id}
                    duration={durations[track.id]}
                    imageLoaded={imageLoaded}
                    onImageLoaded={markImageLoaded}
                    onSelect={() => selectMusic(track)}
                    onTogglePlay={() =>
                      togglePlayPause(track.id, track.musicFile)
                    }
                  />
                ))}
              </div>
              <input type="hidden" {...musicIdField} />
            </div>
            <div className="flex-shrink-0 mt-[20px]">
              {selectedMusic && (
                <SelectedMusicPlayer
                  selectedMusic={selectedMusic}
                  isPlaying={playingMusicId === selectedMusic.id}
                  currentTime={currentTime}
                  duration={duration}
                  onRemove={removeMusic}
                  onTogglePlay={() =>
                    togglePlayPause(selectedMusic.id, selectedMusic.musicFile)
                  }
                />
              )}
            </div>
            <div className="flex-shrink-0 flex flex-row justify-end items-center mt-[20px]">
              <VioletButton
                text="Add Music"
                className="w-[120px]"
                type="button"
                onClick={() => onOpenChange(false)}
              />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
