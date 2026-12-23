"use client";
import { useEffect, useState } from "react";
import PublishCuentto from "@/components/cuentto/PublishCuenttoDialog";
import GuestSignupPrompt from "@/components/auth/GuestSignupPrompt";
import AddTitlePrompt from "@/components/cuentto/AddTitlePrompt";
import CircleMembers from "@/components/circles/CircleMembers";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Dialog } from "@/components/ui/dialog";
import { isAuthenticated } from "@/lib/api/auth";
import { Cuentto } from "@/types/cuentto";
import { estimateReadingTime } from "./cuenttoFormUtils";
import { useChallengeCountdown } from "./hooks/useChallengeCountdown";
import { useComposerParams } from "./hooks/useComposerParams";
import { useComposerSteps } from "./hooks/useComposerSteps";
import { useCreateCircle } from "./hooks/useCreateCircle";
import { useCuenttoFormState } from "./hooks/useCuenttoFormState";
import { useCuenttoSubmit } from "./hooks/useCuenttoSubmit";
import { useGuestShareDefault } from "./hooks/useGuestShareDefault";
import { useGuestSignup } from "./hooks/useGuestSignup";
import { useMoodSelection } from "./hooks/useMoodSelection";
import { useMusicLibrary } from "./hooks/useMusicLibrary";
import { useMusicSelection } from "./hooks/useMusicSelection";
import { useShareSelection } from "./hooks/useShareSelection";
import { useUserCircles } from "./hooks/useUserCircles";
import { useWritingPrompt } from "./hooks/useWritingPrompt";
import CreateCircleStep from "./steps/CreateCircleStep";
import EmotionStep from "./steps/EmotionStep";
import ShareOptionsStep from "./steps/ShareOptionsStep";
import ComposerToolbar from "./toolbar/ComposerToolbar";
import MusicSheet from "./toolbar/MusicSheet";
import ChallengeInfoBanner from "./write/ChallengeInfoBanner";
import WriteStepActions from "./write/WriteStepActions";
import WritingFields from "./write/WritingFields";
import WritingPromptBanner from "./write/WritingPromptBanner";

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

/**
 * The 3-step Create/Edit Cuentto composer: write (title, editor, music),
 * pick an emotion, then choose who to share with.
 */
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
  } = useCuenttoFormState(initialData);
  const {
    promptGroupId,
    dailyPromptSlug,
    draftKey,
    isPromptFlow,
    stepParam,
    challengeParam,
    durationParam,
  } = useComposerParams(isEdit);

  const [step, setStep] = useState(() => (stepParam === "3" ? 3 : 1));
  const [isAuthed, setIsAuthed] = useState(() => isAuthenticated());
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sidebarContent, setSidebarContent] = useState("music");

  // The effects below (including those inside the hooks) run in this order,
  // which keeps the page's requests going out in the same order.
  useEffect(() => {
    setIsAuthed(isAuthenticated());
  }, []);

  useEffect(() => {
    if (stepParam === "3") {
      setStep(3);
    }
  }, [stepParam]);

  const { prompt, promptMusicId, promptSongSettled, setPromptSongSettled } =
    useWritingPrompt(promptGroupId, dailyPromptSlug);
  const challenge = useChallengeCountdown(challengeParam, durationParam);

  const description = watch("description");
  useEffect(() => {
    const readingTime = estimateReadingTime(description);
    setValue("duration", readingTime);
  }, [description, setValue]);

  const library = useMusicLibrary(promptSongSettled);
  const { moods, moodsLoading, selectedMood, selectMood } = useMoodSelection(
    initialData,
    setValue,
  );
  const music = useMusicSelection({
    isEdit,
    initialData,
    musics: library.musics,
    promptMusicId,
    setPromptSongSettled,
    getValues,
    setValue,
  });
  const { loadMusics } = library;
  useEffect(() => {
    loadMusics();
  }, [loadMusics]);

  const { groups, setGroups, groupsLoaded, loadGroups, innerCircleGroup } =
    useUserCircles(getValues, setValue);
  const guest = useGuestSignup({ draftKey, loadGroups, setIsAuthed, setStep });
  const guestShareDefaultKey = useGuestShareDefault({
    isEdit,
    stepParam,
    guestSignedIn: guest.guestSignedIn,
    innerCircleGroup,
    setValue,
  });

  const share = useShareSelection({
    initialData,
    groups,
    groupsLoaded,
    innerCircleGroup,
    watch,
    setValue,
  });
  const circle = useCreateCircle({ getValues, setValue, setGroups });
  const steps = useComposerSteps({
    isEdit,
    draftKey,
    localDraftId,
    trigger,
    getValues,
    clearErrors,
    setStep,
    askGuestToSignUp: guest.askGuestToSignUp,
  });
  const submit = useCuenttoSubmit({
    isEdit,
    cuenttoId,
    localDraftId,
    draftKey,
    canShare: share.canShare,
    askGuestToSignUp: guest.askGuestToSignUp,
    setStep,
  });
  const submitForm = handleSubmit(submit.onSubmit);
  const goToPreviousStep = () => setStep((prev) => Math.max(prev - 1, 1));
  const handleStepSheetChange = (isOpen: boolean) => {
    if (!isOpen) {
      setStep(1);
      circle.closeCreateCircle();
    }
  };

  return (
    <form onSubmit={submitForm} className="flex flex-col w-full mt-10">
      <ComposerToolbar
        showTimer={challenge.isChallenge && !challenge.challengeUntimed}
        timerReady={challenge.challengeReady}
        secondsLeft={challenge.challengeSecondsLeft}
        durationField={register("duration")}
        control={control}
      >
        <MusicSheet
          open={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          sidebarContent={sidebarContent}
          onBrowse={() => setSidebarContent("music")}
          isAuthed={isAuthed}
          isPromptFlow={isPromptFlow}
          music={music}
          library={library}
          musicIdField={register("musicId")}
        />
      </ComposerToolbar>

      {challenge.isChallenge &&
        challenge.challengeInfo &&
        !challenge.challengeInfoDismissed && (
          <ChallengeInfoBanner
            info={challenge.challengeInfo}
            onDismiss={challenge.dismissChallengeInfo}
          />
        )}

      {prompt && <WritingPromptBanner prompt={prompt} />}

      <WritingFields
        titleField={register("title")}
        control={control}
        errors={errors}
        onEditorGesture={music.notifyEditorGesture}
      />
      <WriteStepActions
        visible={step === 1}
        canSaveDraft={steps.canSaveDraft}
        savingDraft={steps.savingDraft}
        onSaveDraft={steps.handleSaveAsDraft}
        onNext={steps.handleFirstStep}
      />

      <Sheet open={step > 1} onOpenChange={handleStepSheetChange}>
        <SheetContent className="bg-white flex flex-col justify-between border-none !max-w-none !w-full md:!w-[588px] border-l px-6 py-10 sm:px-[50px] sm:py-[60px] border-light-gray">
          {step === 2 && (
            <EmotionStep
              moods={moods}
              moodsLoading={moodsLoading}
              selectedMood={selectedMood}
              onSelectMood={selectMood}
              moodError={errors.moodId}
              moodIdField={register("moodId")}
              isAuthed={isAuthed}
              onPrevious={goToPreviousStep}
              onNext={steps.handleNextStep}
            />
          )}
          {step === 3 && circle.shareView === "createCircle" && (
            <CreateCircleStep circle={circle} />
          )}
          {step === 3 &&
            circle.shareView === "circleMembers" &&
            circle.createdCircle && (
              <CircleMembers
                group={circle.createdCircle}
                onDone={circle.closeCreateCircle}
                onCancel={circle.closeCreateCircle}
              />
            )}
          {step === 3 && circle.shareView === "options" && (
            <ShareOptionsStep
              isEdit={isEdit}
              isAuthed={isAuthed}
              groups={groups}
              innerCircleGroup={innerCircleGroup}
              guestShareDefaultKey={guestShareDefaultKey}
              currentShareSelection={share.currentShareSelection}
              onShareChange={share.handleShareChange}
              canShare={share.canShare}
              error={submit.error}
              loading={submit.loading}
              onCreateCircle={circle.openCreateCircle}
              onPrevious={goToPreviousStep}
              onSubmit={submitForm}
            />
          )}
        </SheetContent>
      </Sheet>
      <Dialog
        open={guest.guestSignupOpen}
        onOpenChange={guest.setGuestSignupOpen}
      >
        {guest.guestSignupOpen && (
          <GuestSignupPrompt
            onAuthenticated={guest.handleGuestAuthenticated}
            onKeepWriting={() => guest.setGuestSignupOpen(false)}
          />
        )}
      </Dialog>
      <AddTitlePrompt
        open={steps.titlePromptOpen}
        onOpenChange={steps.setTitlePromptOpen}
        onClosed={() => setFocus("title")}
      />
      <Dialog open={submit.openDialog} onOpenChange={submit.setOpenDialog}>
        <PublishCuentto
          variant={isEdit ? "updated" : "published"}
          audience={submit.publishedAudience}
        />
      </Dialog>
      <audio
        ref={music.audioRef}
        onTimeUpdate={music.handleTimeUpdate}
        onLoadedMetadata={music.handleLoadedMetadata}
        onEnded={music.handleEnded}
      />
    </form>
  );
}
