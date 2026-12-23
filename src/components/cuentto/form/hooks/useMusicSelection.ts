import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { musicUrl } from "@/lib/media";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Cuentto } from "@/types/cuentto";
import { Music } from "@/types/music";
import { SelectedMusic } from "../cuenttoFormTypes";
import { toSelectedMusic } from "../cuenttoFormUtils";

interface UseMusicSelectionOptions {
  isEdit: boolean;
  initialData?: Partial<Cuentto>;
  musics: Music[];
  promptMusicId: number | null;
  setPromptSongSettled: Dispatch<SetStateAction<boolean>>;
  getValues: UseFormGetValues<CuenttoCreateData>;
  setValue: UseFormSetValue<CuenttoCreateData>;
}

/** The picked background song and its playback in the composer. */
export interface MusicSelection {
  audioRef: RefObject<HTMLAudioElement | null>;
  selectedMusic: SelectedMusic | null;
  playingMusicId: number | null;
  /** Playback position of the `<audio>` element, in seconds. */
  currentTime: number;
  /** Length of the song loaded in the `<audio>` element, in seconds. */
  duration: number;
  togglePlayPause: (musicId: number, musicFile: string) => Promise<void>;
  selectMusic: (music: Music) => void;
  removeMusic: () => void;
  /** Passes a tap or key in the editor on to a prompt song waiting to start. */
  notifyEditorGesture: () => void;
  handleTimeUpdate: () => void;
  handleLoadedMetadata: () => void;
  handleEnded: () => void;
}

/**
 * Tracks the selected song, plays it through the form's `<audio>` element,
 * restores the song of an edited Cuentto or draft, and starts a Today's
 * Prompt song on a fresh start.
 */
export function useMusicSelection({
  isEdit,
  initialData,
  musics,
  promptMusicId,
  setPromptSongSettled,
  getValues,
  setValue,
}: UseMusicSelectionOptions): MusicSelection {
  const [selectedMusic, setSelectedMusic] = useState<SelectedMusic | null>(
    null,
  );
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playingMusicId, setPlayingMusicId] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!initialData || musics.length === 0) return;
    const targetId = initialData.musicId ?? initialData.music?.id;
    if (targetId == null) return;
    const match = musics.find((m) => m.id === targetId);
    if (match) {
      setSelectedMusic(toSelectedMusic(match));
      setValue("musicId", match.id);
    }
  }, [initialData, musics, setValue]);

  // Writing from a Today's Prompt that has a song starts with that song
  // selected and playing. Only on a fresh start — a restored draft or an edit
  // keeps its own choice — and only if no song has been picked yet. Applied
  // once, so the writer can change, pause or remove it freely afterwards.
  const promptMusicApplied = useRef(false);
  // Set while the browser has blocked autoplay: the writer's first tap or
  // keypress (on the page or in the editor) starts the song instead.
  const promptSongGesture = useRef<{
    onGesture: (event?: Event) => void;
    disarm: () => void;
  } | null>(null);
  useEffect(() => () => promptSongGesture.current?.disarm(), []);
  useEffect(() => {
    if (promptMusicApplied.current) return;
    if (isEdit || initialData) {
      // A restored draft or an edit keeps its own song: nothing to start.
      setPromptSongSettled(true);
      return;
    }
    if (!promptMusicId || musics.length === 0) return;
    promptMusicApplied.current = true;
    if (getValues("musicId")) {
      setPromptSongSettled(true);
      return;
    }
    const match = musics.find((m) => m.id === promptMusicId);
    if (!match) {
      setPromptSongSettled(true);
      return;
    }
    setValue("musicId", match.id);
    setSelectedMusic(toSelectedMusic(match));

    const src = musicUrl(match.musicFile);
    // True when there's nothing left to do: it's playing, or the writer has
    // since removed or swapped the song. False when the browser blocked it.
    const tryPlay = async () => {
      const audio = audioRef.current;
      if (!audio || getValues("musicId") !== match.id) return true;
      if (!audio.paused) return true;
      if (audio.src !== src) {
        audio.src = src;
        audio.currentTime = 0;
      }
      try {
        await audio.play();
        setPlayingMusicId(match.id);
        return true;
      } catch {
        return false;
      }
    };

    // Coming from a click (e.g. Start Writing on a shared link) most
    // browsers allow this straight away; Safari and fresh tabs may not.
    void tryPlay().then((done) => {
      // Started, or blocked until the writer's first tap — either way the
      // song's own request has gone out, so the library can load now.
      setPromptSongSettled(true);
      if (done) return;
      const onGesture = (event?: Event) => {
        disarm();
        // Their own tap on the music controls decides instead.
        const target = event?.target;
        if (target instanceof Element && target.closest("[data-music-control]"))
          return;
        void tryPlay();
      };
      const disarm = () => {
        document.removeEventListener("click", onGesture, true);
        document.removeEventListener("keydown", onGesture, true);
        promptSongGesture.current = null;
      };
      document.addEventListener("click", onGesture, true);
      document.addEventListener("keydown", onGesture, true);
      promptSongGesture.current = { onGesture, disarm };
    });
  }, [isEdit, initialData, promptMusicId, musics, getValues, setValue]);

  const togglePlayPause = async (musicId: number, musicFile: string) => {
    if (!audioRef.current) return;
    if (playingMusicId === musicId) {
      audioRef.current.pause();
      setPlayingMusicId(null);
    } else {
      if (audioRef.current.src !== musicUrl(musicFile)) {
        audioRef.current.src = musicUrl(musicFile);
        audioRef.current.currentTime = 0;
      }
      try {
        await audioRef.current.play();
        setPlayingMusicId(musicId);
      } catch (error) {
        console.error("Audio playback failed:", error);
      }
    }
  };

  const selectMusic = (music: Music) => {
    setValue("musicId", music.id);
    setSelectedMusic(toSelectedMusic(music));
  };

  const removeMusic = () => {
    setValue("musicId", 0);
    setSelectedMusic(null);
    if (playingMusicId === selectedMusic?.id) {
      audioRef.current?.pause();
      setPlayingMusicId(null);
    }
  };

  return {
    audioRef,
    selectedMusic,
    playingMusicId,
    currentTime,
    duration,
    togglePlayPause,
    selectMusic,
    removeMusic,
    notifyEditorGesture: () => promptSongGesture.current?.onGesture(),
    handleTimeUpdate: () => setCurrentTime(audioRef.current?.currentTime || 0),
    handleLoadedMetadata: () => setDuration(audioRef.current?.duration || 0),
    handleEnded: () => setPlayingMusicId(null),
  };
}
