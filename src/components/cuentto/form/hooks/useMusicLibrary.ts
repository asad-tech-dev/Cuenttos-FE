import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMusics } from "@/lib/api/music";
import { musicUrl } from "@/lib/media";
import { Durations, Music } from "@/types/music";
import { formatTime } from "../cuenttoFormUtils";

/** The background-music library shown in the music sheet. */
export interface MusicLibrary {
  musics: Music[];
  durations: Durations;
  /** The library's cover art has loaded (one flag shared by every row). */
  imageLoaded: boolean;
  markImageLoaded: () => void;
  /** Fetches the songs. The caller decides when, to keep request order. */
  loadMusics: () => Promise<void>;
}

/**
 * Holds the music library and reads each song's length. `promptSongSettled`
 * holds the length reads back while a Today's Prompt song is starting.
 */
export function useMusicLibrary(promptSongSettled: boolean): MusicLibrary {
  const [musics, setMusics] = useState<Music[]>([]);
  const [durations, setDurations] = useState<Durations>({});
  const [imageLoaded, setImageLoaded] = useState(false);

  // The library's song lengths are read by loading every song's metadata at
  // once. That floods the connection to the music server, so when writing
  // from a Today's Prompt it waits until the prompt's own song has started
  // (or turns out not to need starting) — otherwise that song queues behind
  // the whole library and starts seconds late. Capped, so the lengths still
  // show if the prompt song never settles.
  const durationsStarted = useRef(false);
  useEffect(() => {
    if (musics.length === 0 || durationsStarted.current) return;
    const fetchDurations = async () => {
      if (durationsStarted.current) return;
      durationsStarted.current = true;
      const tempDurations: Durations = {};
      await Promise.all(
        musics.map((music) => {
          return new Promise<void>((resolve) => {
            if (!music.musicFile) {
              resolve();
              return;
            }
            const audio = new Audio();
            audio.preload = "metadata";
            // Only the length is needed: stop the download once it's known.
            const release = () => {
              audio.removeAttribute("src");
              audio.load();
            };
            audio.addEventListener("loadedmetadata", () => {
              tempDurations[music.id] = formatTime(audio.duration);
              release();
              resolve();
            });
            audio.addEventListener("error", () => {
              // Releasing may also fire "error"; keep a length already read.
              if (!(music.id in tempDurations)) {
                tempDurations[music.id] = "0:00";
              }
              resolve();
            });
            audio.src = musicUrl(music.musicFile);
          });
        }),
      );
      setDurations(tempDurations);
    };
    if (promptSongSettled) {
      fetchDurations();
      return;
    }
    const timer = setTimeout(fetchDurations, 5000);
    return () => clearTimeout(timer);
  }, [musics, promptSongSettled]);

  const markImageLoaded = useCallback(() => setImageLoaded(true), []);

  const loadMusics = useCallback(async () => {
    try {
      const data = await fetchMusics();
      setMusics(data);
    } catch (error) {
      console.log(error);
    }
  }, []);

  return { musics, durations, imageLoaded, markImageLoaded, loadMusics };
}
