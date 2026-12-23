"use client";

import { RefObject, useEffect, useRef, useState } from "react";
import { Cuentto } from "@/types/cuentto";

interface BackgroundMusic {
  /** Attach to the cuentto's `<audio>` element. */
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  /** Keeps `isPlaying` in sync with the audio element's play/pause events. */
  setIsPlaying: (playing: boolean) => void;
  togglePlayPause: () => void;
}

/**
 * Plays a cuentto's background music once it has loaded, falling back to the
 * first moment the browser allows playback.
 */
export function useBackgroundMusic(
  loading: boolean,
  cuentto: Cuentto | null,
): BackgroundMusic {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  // Browsers block unmuted autoplay until the user has interacted with the
  // page, so a shared link opened in a fresh tab cannot make sound on its
  // own. Try as soon as the track is rendered; if the browser refuses,
  // start at the earliest moment it allows: the first interaction anywhere
  // on the page (pointer, touch, key), or the tab becoming visible/focused
  // (covers links opened in a background tab). All auto-start machinery is
  // torn down after the first successful start or the first use of the
  // play/pause button, so it can never override a manual pause.
  useEffect(() => {
    const audio = audioRef.current;
    if (loading || !cuentto?.music || !audio) return;

    let cancelled = false;
    const gestureEvents = ["pointerdown", "touchend", "keydown", "click"];

    function disarm() {
      gestureEvents.forEach((name) =>
        document.removeEventListener(name, startOnGesture),
      );
      document.removeEventListener("visibilitychange", retryWhenVisible);
      window.removeEventListener("focus", retryWhenVisible);
    }

    function startOnGesture(event: Event) {
      // The play/pause button handles its own gesture — hand control over
      // to it instead of double-firing.
      if ((event.target as HTMLElement | null)?.closest("[data-play-toggle]")) {
        disarm();
        return;
      }
      // Keep listeners armed until a play attempt actually succeeds; some
      // browsers only accept certain gesture types as activation.
      audio?.play().then(disarm).catch(() => {});
    }

    function retryWhenVisible() {
      if (document.visibilityState !== "visible") return;
      audio?.play().then(disarm).catch(() => {});
    }

    audio.play().catch(() => {
      if (cancelled) return;
      setIsPlaying(false);
      gestureEvents.forEach((name) =>
        document.addEventListener(name, startOnGesture),
      );
      document.addEventListener("visibilitychange", retryWhenVisible);
      window.addEventListener("focus", retryWhenVisible);
    });

    return () => {
      cancelled = true;
      disarm();
      audio.pause();
    };
  }, [loading, cuentto]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  return { audioRef, isPlaying, setIsPlaying, togglePlayPause };
}
