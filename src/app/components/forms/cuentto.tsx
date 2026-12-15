"use client";
import { useForm, Controller } from "react-hook-form";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleAlert,
  Pause,
  Plus,
  Smile,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import PublishCuentto, { PublishAudience } from "../popups/publishCuentto";
import GuestSignupPrompt from "../popups/guestSignupPrompt";
import AddTitlePrompt from "../popups/addTitlePrompt";
import Image from "next/image";
import { CheckIcon, CloseIcon, MicIcon, MusicIcon, PlayIcon } from "../icons";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import CustomRadioButtonGroup from "../ui/CustomRadioButtonGroup";
import { Dialog } from "@/components/ui/dialog";
import { Editor } from "@tinymce/tinymce-react";
import VioletButton from "../buttons/VioletButton";
import { hasShareAudience } from "@/lib/shareAudience";
import CircleMembers from "./circleMembers";
import EmptyInnerCircleNotice from "./EmptyInnerCircleNotice";
import { Mood } from "@/types/mood";
import { Music, Durations } from "@/types/music";
import { Group } from "@/types/group";
import { Cuentto } from "@/types/cuentto";
import { Question } from "@/types/questionGroup";
import { fetchMusics } from "@/lib/api/music";
import { fetchThinkPromptBySlug, fetchThinkToday } from "@/lib/api/think";
import { createGroup, fetchGroups } from "@/lib/api/group";
import { CIRCLE_EMOJI_SUGGESTIONS, toSingleEmoji } from "@/lib/emoji";
import EmojiInput from "../ui/EmojiInput";
import { fetchMoods } from "@/lib/api/mood";
import { fetchQuestionGroupById } from "@/lib/api/questionGroup";
import { firstValidQuestion } from "@/lib/questionPrompt";
import { CuenttoSchema, CuenttoCreateData } from "@/lib/formSchemas/cuentto";
import { createCuentto, updateCuentto } from "@/lib/api/cuentto";
import { getCurrentUserId, isAuthenticated } from "@/lib/api/auth";
import {
  saveCuenttoDraft,
  clearCuenttoDraft,
  promptDraftKey,
} from "@/lib/cuenttoDraft";
import { saveLocalDraft, deleteLocalDraft } from "@/lib/localDrafts";

interface CuenttoFormProps {
  mode?: "create" | "edit";
  cuenttoId?: number;
  // Partial rather than Cuentto: edit mode passes a full, already-published
  // Cuentto, but a restored guest draft (see saveCuenttoDraft) only ever has
  // the CuenttoCreateData fields — every read below is already optional-safe.
  initialData?: Partial<Cuentto>;
  // Set when this form was opened from a local (device-only) draft shown on
  // /write, so "Save as draft" updates it in place instead of duplicating
  // it, and it's removed once the cuentto is actually published.
  localDraftId?: string;
}

// Fallback countdown: what the sprint was before challenges became
// admin-managed, and what a legacy ?challenge=5min link still means.
const CHALLENGE_DURATION_SECONDS = 5 * 60;
// The built-in sprint's instructions (same copy as the Think page's default
// card), shown for a legacy ?challenge=5min link.
const DEFAULT_CHALLENGE_INFO = {
  title: "5-min sprint",
  description: "Write without stopping. Don't edit. Just flow.",
};

function formatChallengeTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function getDarkerColor(hex?: string, factor = 0.55): string {
  if (!hex || !hex.startsWith("#")) return "#3B3363";
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c.split("").map((x) => x + x).join("");
  }
  if (c.length !== 6) return "#3B3363";
  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  r = Math.max(0, Math.floor(r * (1 - factor)));
  g = Math.max(0, Math.floor(g * (1 - factor)));
  b = Math.max(0, Math.floor(b * (1 - factor)));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export default function CuenttoForm({
  mode = "create",
  cuenttoId,
  initialData,
  localDraftId,
}: CuenttoFormProps = {}) {
  const isEdit = mode === "edit";
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    getValues,
    control,
    trigger,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<CuenttoCreateData>({
    resolver: zodResolver(CuenttoSchema),
    mode: "onChange",
    defaultValues: {
      title: initialData?.title ?? "",
      description: initialData?.description ?? "",
      duration: initialData?.duration ?? 0,
      moodId: initialData?.moodId ?? initialData?.mood?.id ?? 0,
      musicId: initialData?.musicId ?? initialData?.music?.id ?? 0,
      // A new Cuentto is shared publicly by default.
      isPublic: initialData ? (initialData.isPublic ?? false) : true,
      isSelfShared: initialData?.isSelfShared ?? false,
      groupIds: initialData?.groupIds ?? [],
    },
  });

  const router = useRouter();
  const searchParams = useSearchParams();
  const promptGroupId = !isEdit ? searchParams.get("promptGroupId") : null;
  // An admin-written Today's Prompt (by share slug) instead of a question.
  const dailyPromptSlug = !isEdit ? searchParams.get("dailyPrompt") : null;
  const draftKey = promptDraftKey(promptGroupId, dailyPromptSlug);
  // Writing from a prompt picked on Think (a mood prompt or Today's Prompt):
  // its song can't be removed and its name doesn't open the music library.
  const isPromptFlow = !!(promptGroupId || dailyPromptSlug);
  const stepParam = searchParams.get("step");

  const [loading, setLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [step, setStep] = useState(() => (stepParam === "3" ? 3 : 1));
  const [isAuthed, setIsAuthed] = useState(() => isAuthenticated());
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sidebarContent, setSidebarContent] = useState("music");
  const [error, setError] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedMusic, setSelectedMusic] = useState<{
    id: number;
    name: string;
    musicFile: string;
    albumArt: string;
    artist: string;
  } | null>(null);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [moodsLoading, setMoodsLoading] = useState(true);
  const [groups, setGroups] = useState<Group[]>([]);
  // The user's circles have loaded, so a group id not among them is stale.
  const [groupsLoaded, setGroupsLoaded] = useState(false);
  // The user has changed the share options. Until then the list shows a
  // default when the form has no audience yet; afterwards it shows exactly
  // what they picked — including nothing.
  const [shareTouched, setShareTouched] = useState(false);
  const [musics, setMusics] = useState<Music[]>([]);
  const [durations, setDurations] = useState<Durations>({});
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playingMusicId, setPlayingMusicId] = useState<number | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [publishedAudience, setPublishedAudience] =
    useState<PublishAudience>("public");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsAuthed(isAuthenticated());
  }, []);

  useEffect(() => {
    if (stepParam === "3") {
      setStep(3);
    }
  }, [stepParam]);

  // A prompt picked on /think (?promptGroupId=) is shown at the top of the
  // writing step, matching the mobile app — it never applies in edit mode.
  const [prompt, setPrompt] = useState<{
    groupTitle: string;
    question: Question;
  } | null>(null);
  // The song an admin attached to the Today's Prompt being written from.
  const [promptMusicId, setPromptMusicId] = useState<number | null>(null);
  // False while a Today's Prompt song may still need to start playing; the
  // music library holds back its own loading until then (see below).
  const [promptSongSettled, setPromptSongSettled] = useState(!dailyPromptSlug);

  useEffect(() => {
    if (!promptGroupId) return;
    let cancelled = false;
    (async () => {
      try {
        const group = await fetchQuestionGroupById(Number(promptGroupId));
        const question = firstValidQuestion(group.questions);
        if (!cancelled && question) {
          setPrompt({ groupTitle: group.title, question });
        }
      } catch (error) {
        console.log(error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [promptGroupId]);

  useEffect(() => {
    if (!dailyPromptSlug) return;
    let cancelled = false;
    (async () => {
      try {
        const thinkPrompt = await fetchThinkPromptBySlug(dailyPromptSlug);
        if (!cancelled && thinkPrompt?.text?.trim()) {
          setPrompt({
            groupTitle: "Today's Prompt",
            question: { text: thinkPrompt.text },
          });
          if (thinkPrompt.musicId) {
            setPromptMusicId(thinkPrompt.musicId);
            return;
          }
        }
        if (!cancelled) setPromptSongSettled(true);
      } catch (error) {
        console.log(error);
        if (!cancelled) setPromptSongSettled(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dailyPromptSlug]);

  // A challenge on /think opens straight into Create Cuentto with a live
  // countdown. `?challenge=<id>` is the admin-managed form; `?challenge=5min`
  // is the original literal, still honoured so links already shared or
  // bookmarked keep working.
  const challengeParam = isEdit ? null : searchParams.get("challenge");
  const isChallenge = Boolean(challengeParam);

  // When the writer arrives from /think, the challenge's real length is carried
  // in the URL (?duration=<seconds>), so the countdown renders the correct
  // value on the very first paint — no flash of the 5:00 default and no wait.
  const durationParam = isEdit ? null : searchParams.get("duration");
  const parsedDuration = durationParam ? Number(durationParam) : NaN;
  const hasValidDuration = Number.isFinite(parsedDuration) && parsedDuration > 0;
  // ?duration=none marks a challenge with no time limit: instructions only,
  // no countdown.
  const isUntimedParam = durationParam === "none";
  const [challengeUntimed, setChallengeUntimed] = useState(isUntimedParam);
  const initialDuration = hasValidDuration
    ? parsedDuration
    : CHALLENGE_DURATION_SECONDS;

  const [challengeDuration, setChallengeDuration] = useState(initialDuration);
  const [challengeSecondsLeft, setChallengeSecondsLeft] =
    useState(initialDuration);
  // The timer value is authoritative once we know it up-front (the duration
  // param, or the fixed 5min legacy sprint) or the fallback fetch has resolved.
  // Until then we render a neutral placeholder instead of a wrong number.
  const [challengeReady, setChallengeReady] = useState(
    () => hasValidDuration || isUntimedParam || challengeParam === "5min",
  );

  // The challenge's instructions, shown in full above the editor while
  // writing (the Think card is only a preview).
  const [challengeInfo, setChallengeInfo] = useState<{
    title: string;
    description: string;
  } | null>(() => (challengeParam === "5min" ? DEFAULT_CHALLENGE_INFO : null));
  const [challengeInfoDismissed, setChallengeInfoDismissed] = useState(false);

  // /api/think/today returns the challenge on display (the one just clicked);
  // a normal writer can't hit the admin route. It supplies the instructions,
  // and the duration for a ?challenge=<id> link that didn't carry it (older
  // shares/bookmarks). If it stopped being live in between, the defaults
  // stand rather than erroring.
  useEffect(() => {
    if (!challengeParam || challengeParam === "5min") return;
    let cancelled = false;
    (async () => {
      try {
        const { challenge } = await fetchThinkToday();
        if (cancelled) return;
        if (challenge && String(challenge.id) === challengeParam) {
          setChallengeInfo({
            title: challenge.title,
            description: challenge.description,
          });
          if (!hasValidDuration && !isUntimedParam) {
            if (challenge.durationSeconds == null) setChallengeUntimed(true);
            else setChallengeDuration(challenge.durationSeconds);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setChallengeReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [challengeParam, hasValidDuration, isUntimedParam]);

  // Keep the remaining time in step with the resolved duration.
  useEffect(() => {
    setChallengeSecondsLeft(challengeDuration);
  }, [challengeDuration]);

  // Tick only once the duration is known, so the countdown always starts from
  // the correct full length.
  useEffect(() => {
    if (!isChallenge || !challengeReady || challengeUntimed) return;
    const interval = setInterval(() => {
      setChallengeSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isChallenge, challengeReady, challengeUntimed]);

  const innerCircleGroup = groups.find((g) => g.default);

  const initialShareSelection: (string | number)[] = (() => {
    if (!initialData) return ["all"];
    if (initialData.isSelfShared) return ["self"];
    const values: (string | number)[] = [];
    if (initialData.isPublic) values.push("all");
    if (initialData.groupIds && initialData.groupIds.length > 0)
      values.push(...initialData.groupIds);
    if (values.length > 0) return values;
    return innerCircleGroup ? [innerCircleGroup.id] : ["all"];
  })();

  // What the share options show when they (re)mount — the form's current
  // choice, so leaving the list (e.g. to create a circle) doesn't reset it.
  const shareIsSelf = watch("isSelfShared");
  const shareIsPublic = watch("isPublic");
  const shareGroupIds = watch("groupIds");
  const currentShareSelection: (string | number)[] = (() => {
    if (shareIsSelf) return ["self"];
    const values: (string | number)[] = [
      ...(shareIsPublic ? ["all"] : []),
      ...(shareGroupIds ?? []),
    ];
    return values.length > 0 || shareTouched ? values : initialShareSelection;
  })();
  // Share stays disabled until at least one audience is picked.
  const canShare = hasShareAudience(
    shareTouched
      ? {
          isSelfShared: shareIsSelf,
          isPublic: shareIsPublic,
          groupIds: shareGroupIds,
        }
      : {
          isSelfShared: currentShareSelection.includes("self"),
          isPublic: currentShareSelection.includes("all"),
          groupIds: currentShareSelection,
        },
    groupsLoaded ? groups.map((g) => g.id) : undefined,
  );

  // "Create New Circle" view inside the share drawer.
  // "Create New Circle" is two screens, as in the mobile app: the circle's
  // details, then (once it exists) an optional step to add people to it.
  const [shareView, setShareView] = useState<
    "options" | "createCircle" | "circleMembers"
  >("options");
  const [createdCircle, setCreatedCircle] = useState<Group | null>(null);
  const [circleName, setCircleName] = useState("");
  const [circleEmoji, setCircleEmoji] = useState("");
  const [circleDescription, setCircleDescription] = useState("");
  const [circleError, setCircleError] = useState<string | null>(null);
  const [creatingCircle, setCreatingCircle] = useState(false);

  const circleFieldClass =
    "h-[48px] w-full rounded-[8px] border border-gray-9 px-4 text-[16px] text-subtle-black placeholder-gray-7 outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-light-violet";

  const submitCircleOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCreateCircle();
    }
  };

  const closeCreateCircle = () => {
    setShareView("options");
    setCreatedCircle(null);
    setCircleName("");
    setCircleEmoji("");
    setCircleDescription("");
    setCircleError(null);
  };

  const handleCreateCircle = async () => {
    const name = circleName.trim();
    const circleDesc = circleDescription.trim();
    const emoji = toSingleEmoji(circleEmoji);
    if (!name) {
      setCircleError("Please add a circle name");
      return;
    }
    if (!circleDesc) {
      setCircleError("Please add a circle description");
      return;
    }
    try {
      setCreatingCircle(true);
      setCircleError(null);
      const group = await createGroup({
        name,
        description: circleDesc,
        ...(emoji ? { emoji } : {}),
      });
      setGroups((prev) => [...prev, group]);
      // Share with the new circle straight away. "My Journal" can't be
      // combined with circles, so it gives way.
      const keptGroupIds = getValues("isSelfShared")
        ? []
        : (getValues("groupIds") ?? []);
      setValue("isSelfShared", false);
      setValue("groupIds", [...keptGroupIds, group.id]);
      setCircleName("");
      setCircleEmoji("");
      setCircleDescription("");
      setCreatedCircle(group);
      setShareView("circleMembers");
      toast.success("Circle created");
    } catch (err: unknown) {
      setCircleError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ||
              "Could not create the circle. Please try again."
          : "Could not create the circle. Please try again.",
      );
    } finally {
      setCreatingCircle(false);
    }
  };

  const description = watch("description");
  useEffect(() => {
    const readingTime = estimateReadingTime(description);
    setValue("duration", readingTime);
  }, [description, setValue]);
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
        musics.map((musics) => {
          return new Promise<void>((resolve) => {
            if (!musics.musicFile) {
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
              tempDurations[musics.id] = formatTime(audio.duration);
              release();
              resolve();
            });
            audio.addEventListener("error", () => {
              // Releasing may also fire "error"; keep a length already read.
              if (!(musics.id in tempDurations)) {
                tempDurations[musics.id] = "0:00";
              }
              resolve();
            });
            audio.src = `${process.env.NEXT_PUBLIC_API_URL}/uploads/music/${musics.musicFile}`;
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
  const formatTime = (seconds: number): string => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };
  const togglePlayPause = async (musicId: number, musicFile: string) => {
    if (!audioRef.current) return;
    if (playingMusicId === musicId) {
      audioRef.current.pause();
      setPlayingMusicId(null);
    } else {
      if (
        audioRef.current.src !==
        `${process.env.NEXT_PUBLIC_API_URL}/uploads/music/${musicFile}`
      ) {
        audioRef.current.src = `${process.env.NEXT_PUBLIC_API_URL}/uploads/music/${musicFile}`;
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

  const estimateReadingTime = (text: string = ""): number => {
    const trimmedText = text.trim();
    if (trimmedText.length === 0) return 0;
    const wordsPerMinute = 200;
    const words = trimmedText.split(/\s+/);
    return Math.ceil(words.length / wordsPerMinute);
  };

  const selectMood = (id: number, label: string) => {
    if (selectedMood === label) {
      setValue("moodId", 0);
      setSelectedMood(null);
    } else {
      setValue("moodId", id);
      setSelectedMood(label);
    }
  };
  const selectMusic = (
    id: number,
    name: string,
    musicFile: string,
    albumArt: string,
    artist: string,
  ) => {
    {
      setValue("musicId", id);
      setSelectedMusic({ id, name, musicFile, albumArt, artist });
    }
  };
  // A guest (writing from a shared prompt link) who taps Share is invited to
  // create an account or sign in right in a pop-up, without leaving the page.
  // Their writing is also saved to the session, as a safety net if the tab
  // reloads mid-way.
  const [guestSignupOpen, setGuestSignupOpen] = useState(false);
  // True once they've signed in through that pop-up on this page.
  const [guestSignedIn, setGuestSignedIn] = useState(false);
  const askGuestToSignUp = (data: CuenttoCreateData) => {
    saveCuenttoDraft(draftKey, data);
    setGuestSignupOpen(true);
  };

  const goToEmotionStep = () => {
    if (!isEdit && !isAuthenticated()) {
      saveCuenttoDraft(draftKey, getValues());
    }
    setStep(2);
  };
  // Writers can skip the title line while writing; if it's still empty at
  // Next, a pop-up asks for it instead of an error at the top of the page.
  const [titlePromptOpen, setTitlePromptOpen] = useState(false);
  const handleFirstStep = async () => {
    const isBodyValid = await trigger(["duration", "description"]);
    const title = getValues("title") ?? "";
    if (!isBodyValid) {
      // A title that's there but too long still shows its own error.
      if (title.trim()) await trigger("title");
      return;
    }
    if (!title.trim()) {
      clearErrors("title");
      setTitlePromptOpen(true);
      return;
    }
    if (await trigger("title")) goToEmotionStep();
  };
  const handleNextStep = async () => {
    const isMoodValid = await trigger(["moodId"]);
    if (isMoodValid) {
      if (!isEdit && !isAuthenticated()) {
        // Unregistered user clicking Share on the emotion step: save their
        // story and selected emotion, then invite them to create an account.
        askGuestToSignUp(getValues());
        return;
      }
      setStep(3);
    }
  };
  const [savingDraft, setSavingDraft] = useState(false);
  // Guests writing from a shared prompt have no account to keep a draft in,
  // so they never see "Save as draft". Both places that mount this form
  // (create page, edit page) render it client-side only after their own auth
  // check, so reading the token once here is hydration-safe and flicker-free.
  const [canSaveDraft] = useState(() => isAuthenticated());
  const handleSaveAsDraft = () => {
    const userId = getCurrentUserId();
    if (userId == null) return;
    setSavingDraft(true);
    try {
      saveLocalDraft(userId, getValues(), localDraftId);
      router.push("/write");
    } finally {
      setSavingDraft(false);
    }
  };
  useEffect(() => {
    const getMoods = async () => {
      try {
        setMoodsLoading(true);
        const data = await fetchMoods();
        setMoods(data ?? []);
      } catch (error) {
        console.log(error);
      } finally {
        setMoodsLoading(false);
      }
    };
    getMoods();
  }, []);

  useEffect(() => {
    if (!initialData || moods.length === 0) return;
    const targetId = initialData.moodId ?? initialData.mood?.id;
    const match =
      (targetId != null && moods.find((m) => m.id === targetId)) ||
      moods.find((m) => m.title === initialData.mood?.title);
    if (match) {
      setSelectedMood(match.title);
      setValue("moodId", match.id);
    } else if (targetId) {
      // The saved mood no longer exists (e.g. an old draft): ask for a new one
      // rather than publishing with an id the API would reject.
      setValue("moodId", 0);
    }
  }, [initialData, moods, setValue]);

  useEffect(() => {
    if (!initialData || musics.length === 0) return;
    const targetId = initialData.musicId ?? initialData.music?.id;
    if (targetId == null) return;
    const match = musics.find((m) => m.id === targetId);
    if (match) {
      setSelectedMusic({
        id: match.id,
        name: match.name,
        musicFile: match.musicFile,
        albumArt: match.albumArt,
        artist: match.artist,
      });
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
    setSelectedMusic({
      id: match.id,
      name: match.name,
      musicFile: match.musicFile,
      albumArt: match.albumArt,
      artist: match.artist,
    });

    const src = `${process.env.NEXT_PUBLIC_API_URL}/uploads/music/${match.musicFile}`;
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

  useEffect(() => {
    const getMusics = async () => {
      try {
        const data = await fetchMusics();
        setMusics(data);
      } catch (error) {
        console.log(error);
      }
    };
    getMusics();
  }, []);

  const loadGroups = useCallback(async () => {
    try {
      const data = await fetchGroups();
      const userId = getCurrentUserId();
      setGroups(
        userId !== null ? data.filter((g) => g.createdBy === userId) : [],
      );
      setGroupsLoaded(true);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (!innerCircleGroup) return;
    const currentGroupIds = getValues("groupIds");
    const isPublic = getValues("isPublic");
    const isSelfShared = getValues("isSelfShared");
    if (
      (!currentGroupIds || currentGroupIds.length === 0) &&
      !isPublic &&
      !isSelfShared
    ) {
      setValue("groupIds", [innerCircleGroup.id]);
    }
  }, [innerCircleGroup, getValues, setValue]);

  // A guest who just signed up or in after writing (through the pop-up, or
  // the `?step=3` return from the login page) never saw the share options,
  // so start them on Public, the same default members get (a restored draft
  // can't carry an older choice over). Applied once, so any change they make
  // afterwards sticks. The share list only reads its selection on mount, so
  // it's remounted to show the default.
  const guestShareDefaultApplied = useRef(false);
  const [guestShareDefaultKey, setGuestShareDefaultKey] = useState(0);
  useEffect(() => {
    if (isEdit || !innerCircleGroup) return;
    if (stepParam !== "3" && !guestSignedIn) return;
    if (guestShareDefaultApplied.current) return;
    guestShareDefaultApplied.current = true;
    setValue("isSelfShared", false);
    setValue("isPublic", true);
    setValue("groupIds", []);
    setGuestShareDefaultKey((key) => key + 1);
  }, [isEdit, stepParam, guestSignedIn, innerCircleGroup, setValue]);

  // Signed in from the pop-up: the page carries on as a member. Their circles
  // load first so the share step opens with all their options ready.
  const handleGuestAuthenticated = async () => {
    setGuestSignupOpen(false);
    setIsAuthed(true);
    setGuestSignedIn(true);
    await loadGroups();
    setStep(3);
  };

  const onSubmit = async (data: CuenttoCreateData) => {
    // Nothing to share with (every option deselected): the Share button is
    // disabled, and this also stops Enter or any other submit path.
    if (!canShare) return;

    // A guest writing from a shared prompt link can fill out the whole form
    // — login is only required at Publish. Save what they've written so it
    // survives the login/register round trip, and send them there instead
    // of letting the API call 401.
    if (!isEdit && !isAuthenticated()) {
      askGuestToSignUp(data);
      return;
    }

    const { musicId, ...rest } = data;

    try {
      setLoading(true);
      setError(null);
      if (isEdit && cuenttoId != null) {
        await updateCuentto(cuenttoId, {
          title: rest.title,
          description: rest.description,
          duration: rest.duration,
          moodId: rest.moodId,
          ...(musicId ? { musicId } : {}),
          isPublic: rest.isPublic ?? false,
          isSelfShared: rest.isSelfShared ?? false,
          groupIds: rest.groupIds ?? [],
        });
      } else {
        const payload: CuenttoCreateData = musicId
          ? { ...rest, musicId }
          : rest;
        await createCuentto(payload);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            (isEdit
              ? "Cuentto update failed. Please try again."
              : "Cuentto creation failed. Please try again."),
        );
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      return;
    } finally {
      setLoading(false);
    }
    if (localDraftId) {
      const userId = getCurrentUserId();
      if (userId != null) deleteLocalDraft(userId, localDraftId);
    }
    clearCuenttoDraft(draftKey);
    setStep(1);
    setPublishedAudience(
      rest.isSelfShared ? "private" : rest.isPublic ? "public" : "circles",
    );
    setTimeout(() => {
      setOpenDialog(true);
    }, 500);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col w-full mt-10"
    >
      <div className="flex w-full flex-wrap justify-between gap-3 pb-[20px] border-b border-light-gray">
        <div className="flex flex-row gap-3 items-center">
          {isChallenge && !challengeUntimed && (
            <span className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-[100px] bg-light-violet text-violet text-[14px] font-semibold tabular-nums">
              <Timer size={14} />
              {challengeReady ? formatChallengeTime(challengeSecondsLeft) : "–:––"}
            </span>
          )}
          <div className="flex flex-row gap-[5px] items-center">
            <input
              {...register("duration")}
              type="number"
              className="text-dark-violet font-medium w-[10px] text-[16px] bg-none outline-none  placeholder-black no-spinner"
              readOnly
            />
            <p className="text-dark-violet text-[16px] font-medium">min read</p>
          </div>
        </div>
        <div className="flex flex-row items-center gap-6 sm:gap-[40px]">
          <MicIcon
            width={14}
            height={19}
            className="cursor-pointer text-gray-9"
          />
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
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
                <button
                  type="button"
                  onClick={() => setSidebarContent("music")}
                >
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
                      onClick={() => {
                        setValue("musicId", 0);
                        setSelectedMusic(null);
                        if (playingMusicId === selectedMusic.id) {
                          audioRef.current?.pause();
                          setPlayingMusicId(null);
                        }
                      }}
                    />
                  )}
                </>
              )}
            </div>
            <SheetContent
              data-music-control={sidebarContent === "music" ? "" : undefined}
              className="bg-white flex flex-col border-none !max-w-none !w-full md:!w-[588px] border-l px-6 py-10 sm:px-[50px] sm:py-[60px] border-light-gray overflow-hidden"
            >
              {sidebarContent === "music" && (
                <>
                  <div className="flex flex-col justify-start items-start flex-1 min-h-0 w-full">
                    <p className="text-[14px] font-medium text-gray">
                      Add music
                    </p>
                    <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
                      Select a background music
                    </SheetTitle>
                    <div className=" flex flex-col flex-1 min-h-0 mt-[40px] gap-4 w-full justify-start overflow-y-auto pr-4 ">
                      {musics.map((music, index) => (
                        <div
                          key={music.id}
                          className={`flex flex-row justify-between items-center w-full pt-[14px]
                            ${
                              index !== musics.length - 1
                                ? "border-b border-light-gray pb-[25px]"
                                : "border-none"
                            }`}
                          onClick={() =>
                            selectMusic(
                              music.id,
                              music.name,
                              music.musicFile,
                              music.albumArt,
                              music.artist,
                            )
                          }
                        >
                          <div className="flex flex-row items-center gap-4 sm:gap-[30px] min-w-0">
                            <div
                              className="relative cursor-pointer shrink-0"
                              onClick={() =>
                                togglePlayPause(music.id, music.musicFile)
                              }
                            >
                              {!imageLoaded && (
                                <div className="w-[56px] h-[56px] rounded-[8px] bg-gray-6 animate-pulse absolute"></div>
                              )}
                              <img
                                src={
                                  music.albumArt
                                    ? `${process.env.NEXT_PUBLIC_API_URL}/uploads/${music.albumArt}`
                                    : "/default-avatar.png"
                                }
                                alt="music cover"
                                width={56}
                                height={56}
                                className={`w-[56px] h-[56px] rounded-[8px] object-cover object-center transition-opacity duration-500 ease-in ${
                                  imageLoaded ? "opacity-100" : "opacity-0"
                                }`}
                                style={{ filter: "blur(0.7px)" }}
                                onLoad={() =>
                                  setTimeout(() => setImageLoaded(true), 500)
                                }
                              />
                              <div className="w-[29px] h-[29px] absolute z-1000 rounded-full flex justify-center items-center border-[1px] border-white cursor-pointer top-3.5 right-3.5">
                                {playingMusicId === music.id ? (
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
                            {durations[music.id]}
                          </p>
                        </div>
                      ))}
                    </div>
                    <input type="hidden" {...register("musicId")} />
                  </div>
                  <div className="flex-shrink-0 mt-[20px]">
                    {selectedMusic && (
                      <div className="flex flex-row">
                        <img
                          src={
                            selectedMusic.albumArt
                              ? `${process.env.NEXT_PUBLIC_API_URL}/uploads/${selectedMusic.albumArt}`
                              : "/default-avatar.png"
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
                            onClick={() => {
                              setValue("musicId", 0);
                              setSelectedMusic(null);
                              if (playingMusicId === selectedMusic.id) {
                                audioRef.current?.pause();
                                setPlayingMusicId(null);
                              }
                            }}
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
                            <button
                              onClick={() =>
                                togglePlayPause(
                                  selectedMusic.id,
                                  selectedMusic.musicFile,
                                )
                              }
                            >
                              {playingMusicId === selectedMusic.id ? (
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
                    )}
                  </div>
                  <div className="flex-shrink-0 flex flex-row justify-end items-center mt-[20px]">
                    <VioletButton
                      text="Add Music"
                      className="w-[120px]"
                      type="button"
                      onClick={() => setIsSheetOpen(false)}
                    />
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {isChallenge && challengeInfo && !challengeInfoDismissed && (
        <div className="w-full mt-[30px] rounded-[16px] border border-amber-200 bg-amber-50 px-6 py-5 flex flex-col gap-2">
          <div className="flex flex-row items-start justify-between gap-4">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-amber-700 text-[12px] font-bold tracking-[0.08em] uppercase break-words">
              <Zap size={14} className="shrink-0 fill-amber-600 text-amber-600" />
              {challengeInfo.title}
            </span>
            <button
              type="button"
              onClick={() => setChallengeInfoDismissed(true)}
              aria-label="Hide challenge instructions"
              className="shrink-0 cursor-pointer"
            >
              <CloseIcon width={12} height={12} className="text-amber-700" />
            </button>
          </div>
          <p className="text-subtle-black text-[15px] leading-[24px] whitespace-pre-line break-words">
            {challengeInfo.description}
          </p>
        </div>
      )}

      {prompt && (
        <div className="w-full mt-[30px] rounded-[16px] bg-light-violet px-6 py-5 flex flex-col gap-3">
          <div className="flex flex-row items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-violet text-[12px] font-semibold tracking-[0.1em] uppercase">
              <Sparkles size={14} className="text-violet" />
              {prompt.groupTitle}
            </span>
          </div>
          <p className="text-subtle-black text-[18px] font-semibold italic leading-[26px]">
            &quot;{prompt.question.text.trim()}&quot;
          </p>
        </div>
      )}

      <div className="w-full pt-8 pb-6 sm:pt-[70px] sm:pb-[40px] border-gray-7 border-b">
        <input
          {...register("title")}
          placeholder="Title goes here (no need to put it first)"
          className="text-dark-violet placeholder-gray-7 w-full text-[20px] sm:text-[24px] font-normal bg-none outline-none"
        />
        {errors.title && (
          <p className="text-red-400 text-left w-full">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="w-full pt-6 pb-6 sm:pt-[40px] sm:pb-[40px] border-gray-7 border-b overflow-hidden ">
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <Editor
              apiKey={process.env.NEXT_PUBLIC_TINY_MCE || ""}
              value={field.value}
              onEditorChange={(content) => field.onChange(content)}
              // The editor is an iframe, so its taps and keys never reach
              // the page; pass them on for a prompt song waiting to start.
              onClick={() => promptSongGesture.current?.onGesture()}
              onKeyDown={() => promptSongGesture.current?.onGesture()}
              init={{
                branding: false,
                highlight_on_focus: false,
                height: 300,
                menubar: false,
                placeholder:
                  "Start typing here (Doesn’t have to be a large cuentto)",
                plugins:
                  "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
                toolbar:
                  "undo redo | fontsize | bold italic underline strikethrough | align lineheight | numlist bullist indent outdent | removeformat",
                content_style: `
                  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                  body {
                    font-family: 'Inter', sans-serif !important; font-size: 16px !important; color: #191C1D !important; padding-top: 10px !important;
                  }
                     .mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before { color: #A8A9A9; margin-top: 14px !important;}
                       'table { outline: none !important }'}`,
              }}
            />
          )}
        />
        {errors.description && (
          <p className="text-red-400 text-left w-full mt-[10px]">
            {errors.description.message}
          </p>
        )}
      </div>
      <div className="w-full mt-8 sm:mt-[50px] flex flex-row justify-between items-center gap-4">
        {step === 1 && (
          <>
            {canSaveDraft && (
              <button
                type="button"
                onClick={handleSaveAsDraft}
                disabled={savingDraft}
                className="h-[40px] px-4 text-[14px] rounded-[8px] font-medium bg-transparent text-black cursor-pointer disabled:opacity-50"
              >
                Save as draft
              </button>
            )}
            <button
              type="button"
              onClick={handleFirstStep}
              className="ml-auto w-[80px] h-[40px] text-[14px] rounded-[8px] font-medium bg-violet text-white cursor-pointer"
            >
              Next
            </button>
          </>
        )}
      </div>

      <Sheet
        open={step > 1}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setStep(1);
            closeCreateCircle();
          }
        }}
      >
        <SheetContent className="bg-white flex flex-col justify-between border-none !max-w-none !w-full md:!w-[588px] border-l px-6 py-10 sm:px-[50px] sm:py-[60px] border-light-gray">
          {step === 2 && (
            <>
              <div className="flex flex-col justify-start items-start flex-1 min-h-0">
                <p className="text-[14px] font-medium text-gray">Emotions</p>
                <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
                  What emotion did you feel when writing{" "}
                  <br className="hidden sm:inline" />
                  the story?
                </SheetTitle>
                <div className="grid grid-cols-2 md:flex md:flex-wrap md:items-center md:content-start gap-2.5 sm:gap-3.5 mt-6 sm:mt-8 w-full content-start flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-1 py-2 pb-8">
                  {moodsLoading ? (
                    Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="w-full md:w-28 h-[44px] sm:h-[46px] rounded-full bg-light-gray/60 animate-pulse shrink-0"
                      />
                    ))
                  ) : (
                    moods.map((mood) => {
                      const isSelected = selectedMood === mood.title;
                      const darkerCheckColor = getDarkerColor(mood.color, 0.55);
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => selectMood(mood.id, mood.title)}
                          className={`w-full md:w-auto min-h-[44px] sm:min-h-[46px] py-2.5 px-3 sm:px-4 md:px-5 flex items-center justify-center gap-2 rounded-full cursor-pointer text-[13px] sm:text-[14px] font-medium tracking-tight text-subtle-black whitespace-nowrap shrink-0 select-none transition-all duration-150 ease-out active:scale-95 hover:brightness-95 ${
                            isSelected ? "font-semibold shadow-xs" : ""
                          }`}
                          style={{
                            backgroundColor: mood.color || "#EEEAFE",
                          }}
                        >
                          {isSelected && (
                            <CheckIcon
                              width={13}
                              height={10}
                              color={darkerCheckColor}
                              className="shrink-0"
                            />
                          )}
                          <span className="truncate md:overflow-visible">{mood.title}</span>
                        </button>
                      );
                    })
                  )}
                </div>
                {errors.moodId && !selectedMood && (
                  <p className="text-red mt-4 text-left w-full text-[13px] font-medium">
                    {errors.moodId.message}
                  </p>
                )}
              </div>
              <input type="hidden" {...register("moodId")} />

              <div className="flex flex-row justify-end items-center gap-6">
                <p
                  className="text-violet text-[14px] font-medium cursor-pointer"
                  onClick={() => setStep((prev) => Math.max(prev - 1, 1))}
                >
                  previous step
                </p>
                <VioletButton
                  text={!isAuthed ? "Share" : "Next"}
                  className={!isAuthed ? "w-[87px]" : "w-[80px]"}
                  type="button"
                  onClick={handleNextStep}
                />
              </div>
            </>
          )}
          {step === 3 && shareView === "createCircle" && (
            <>
              <div className="flex flex-col justify-start items-start flex-1 min-h-0">
                <p className="text-[14px] font-medium text-gray">
                  Create Circle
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
                              onClick={() =>
                                setCircleEmoji(isSelected ? "" : emoji)
                              }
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
                    <p
                      id="circle-emoji-hint"
                      className="text-[12px] text-gray"
                    >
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
                    <p className="text-red-400 w-full text-left">
                      {circleError}
                    </p>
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
          )}
          {step === 3 && shareView === "circleMembers" && createdCircle && (
            <CircleMembers
              group={createdCircle}
              onDone={closeCreateCircle}
              onCancel={closeCreateCircle}
            />
          )}
          {step === 3 && shareView === "options" && (
            <>
              <div className="flex flex-col justify-start items-start flex-1 min-h-0">
                <p className="text-[14px] font-medium text-gray">Share</p>
                <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
                  Select with who to share your <br></br>Cuentto:
                </SheetTitle>
                {/* The list takes its natural height and only scrolls once it
                    runs out of room, so "Create new circle" always sits right
                    under the last option and stays visible. */}
                <div className="flex flex-col mt-[40px] gap-4 w-full justify-start min-h-0 overflow-y-auto overscroll-y-contain -mx-1 px-1 py-1">
                  <CustomRadioButtonGroup
                    key={`share-radio-${innerCircleGroup?.id ?? "none"}-${guestShareDefaultKey}`}
                    className="flex flex-col gap-4 w-full justify-start"
                    onChange={(values) => {
                      setShareTouched(true);
                      const isSelfShared = values.includes("self");
                      const isPublic = !isSelfShared && values.includes("all");
                      const groupIds = isSelfShared
                        ? []
                        : values.filter(
                            (v): v is number => typeof v === "number",
                          );
                      setValue("isSelfShared", isSelfShared);
                      setValue("isPublic", isPublic);
                      setValue("groupIds", groupIds);
                    }}
                    options={[
                      { value: "all", label: "Public" },
                      ...(innerCircleGroup
                        ? [
                            {
                              value: innerCircleGroup.id,
                              label: innerCircleGroup.name,
                            },
                          ]
                        : []),
                      {
                        value: "self",
                        label: "My Journal",
                      },
                      ...groups
                        .filter((group) => group.id !== innerCircleGroup?.id)
                        .map((group) => ({
                          value: group.id,
                          label: group.name,
                        })),
                    ]}
                    defaultValue={currentShareSelection}
                    exclusiveValues={["self"]}
                  />
                </div>
                {/* Warns when the picked Inner Circle has nobody in it, and
                    offers to add whoever shared the prompt with them. */}
                {isAuthed && innerCircleGroup && (
                  <EmptyInnerCircleNotice
                    circle={innerCircleGroup}
                    selected={currentShareSelection.includes(
                      innerCircleGroup.id,
                    )}
                  />
                )}
                {/* Creating a circle needs an account; guests sharing from a
                    prompt link log in at Share instead. */}
                {isAuthed && (
                  <div className="w-full shrink-0 mt-3 pt-3 border-t border-light-gray">
                    <button
                      type="button"
                      onClick={() => setShareView("createCircle")}
                      className="flex items-center gap-4 p-2 rounded cursor-pointer text-violet text-[16px] font-medium transition-colors hover:bg-light-violet/40"
                    >
                      <span className="w-5 h-5 rounded-full border border-dashed border-violet flex items-center justify-center">
                        <Plus size={12} strokeWidth={2.5} />
                      </span>
                      Create new circle
                    </button>
                  </div>
                )}
                {error && (
                  <p className="text-red-400 w-full text-left">{error}</p>
                )}
              </div>
              {/* Shown while Share is disabled, so it's clear why. */}
              <p
                id="share-audience-hint"
                role="status"
                aria-live="polite"
                className={`w-full text-[14px] text-red-400 items-start gap-2 ${
                  canShare ? "hidden" : "flex"
                }`}
              >
                {!canShare && (
                  <>
                    <CircleAlert
                      size={16}
                      aria-hidden
                      className="shrink-0 mt-[2px]"
                    />
                    {isEdit
                      ? "Please select at least one option to save your changes."
                      : "Please select at least one option to share your Cuentto."}
                  </>
                )}
              </p>
              <div className="flex flex-row justify-end items-center gap-6">
                <p
                  className="text-violet text-[14px] font-medium cursor-pointer"
                  onClick={() => setStep((prev) => Math.max(prev - 1, 1))}
                >
                  previous step
                </p>
                <VioletButton
                  text={isEdit ? "Save" : "Share"}
                  className="w-[87px]"
                  loading={loading}
                  disabled={!canShare}
                  title={canShare ? undefined : "Select who to share with"}
                  aria-describedby={
                    canShare ? undefined : "share-audience-hint"
                  }
                  type="submit"
                  onClick={handleSubmit(onSubmit)}
                />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Dialog open={guestSignupOpen} onOpenChange={setGuestSignupOpen}>
        {guestSignupOpen && (
          <GuestSignupPrompt
            onAuthenticated={handleGuestAuthenticated}
            onKeepWriting={() => setGuestSignupOpen(false)}
          />
        )}
      </Dialog>
      <AddTitlePrompt
        open={titlePromptOpen}
        onOpenChange={setTitlePromptOpen}
        onClosed={() => setFocus("title")}
      />
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <PublishCuentto
          variant={isEdit ? "updated" : "published"}
          audience={publishedAudience}
        />
      </Dialog>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => setPlayingMusicId(null)}
      />
    </form>
  );
}
