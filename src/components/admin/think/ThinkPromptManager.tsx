"use client";

import { ThinkPrompt } from "@/types/think";
import ListSkeleton from "./shared/ListSkeleton";
import LoadErrorPanel from "./shared/LoadErrorPanel";
import ManagerIntro from "./shared/ManagerIntro";
import DeleteConfirmDialog from "./shared/DeleteConfirmDialog";
import LivePromptStatus from "./prompt/LivePromptStatus";
import ThinkPromptForm from "./prompt/ThinkPromptForm";
import ThinkPromptCard from "./prompt/ThinkPromptCard";
import ThinkPromptGroup from "./prompt/ThinkPromptGroup";
import ThinkPromptEmptyState from "./prompt/ThinkPromptEmptyState";
import {
  emptyThinkPromptForm,
  groupPrompts,
  promptToForm,
} from "./prompt/thinkPromptUtils";
import { useThinkPromptManager } from "./prompt/useThinkPromptManager";

/** Admin "Today's Prompt" tab: what's live today, the form and the lists. */
export default function ThinkPromptManager() {
  const {
    prompts,
    today,
    liveId,
    maxWords,
    loading,
    error,
    load,
    form,
    setForm,
    saving,
    togglingId,
    musics,
    musicsLoaded,
    musicsFailed,
    pendingDelete,
    setPendingDelete,
    deleting,
    wordCount,
    overLimit,
    handleSave,
    handleToggle,
    confirmDelete,
  } = useThinkPromptManager();

  if (loading && prompts.length === 0 && !error) {
    return (
      <ListSkeleton
        className="flex flex-col gap-5"
        heights={["h-[104px]", "h-[56px]", "h-[120px]"]}
      />
    );
  }

  if (error) {
    return <LoadErrorPanel message={error} onRetry={load} />;
  }

  const livePrompt = prompts.find((prompt) => prompt.id === liveId) ?? null;
  const { upcoming, rotation, past } = groupPrompts(prompts, today);

  const renderPrompt = (prompt: ThinkPrompt) => (
    <ThinkPromptCard
      key={prompt.id}
      prompt={prompt}
      isLive={prompt.id === liveId}
      song={
        prompt.musicId
          ? musics.find((m) => m.id === prompt.musicId)
          : undefined
      }
      toggling={togglingId === prompt.id}
      onToggle={handleToggle}
      onEdit={(item) => setForm(promptToForm(item))}
      onDelete={setPendingDelete}
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <LivePromptStatus livePrompt={livePrompt} today={today} />

      <ManagerIntro
        showCreate={!form}
        createLabel="New prompt"
        onCreate={() => setForm({ ...emptyThinkPromptForm })}
      >
        A prompt with a date shows on that day. On every other day, the
        prompts without a date take turns, one per day, in the order they were
        written.
      </ManagerIntro>

      {form && (
        <ThinkPromptForm
          form={form}
          today={today}
          maxWords={maxWords}
          wordCount={wordCount}
          overLimit={overLimit}
          saving={saving}
          musics={musics}
          musicsLoaded={musicsLoaded}
          musicsFailed={musicsFailed}
          onChange={setForm}
          onCancel={() => setForm(null)}
          onSave={handleSave}
        />
      )}

      {prompts.length === 0 ? (
        <ThinkPromptEmptyState />
      ) : (
        <>
          <ThinkPromptGroup
            title="Scheduled"
            note="shows on its date"
            items={upcoming}
            renderItem={renderPrompt}
          />
          <ThinkPromptGroup
            title="Rotation"
            note="one per day, in order"
            items={rotation}
            renderItem={renderPrompt}
          />
          <ThinkPromptGroup
            title="Past"
            note="already had their day"
            items={past}
            renderItem={renderPrompt}
          />
        </>
      )}

      <DeleteConfirmDialog
        open={pendingDelete !== null}
        onCancel={() => setPendingDelete(null)}
        title="Delete this prompt?"
        description={
          pendingDelete ? (
            <>
              <span className="font-semibold text-subtle-black">
                &quot;{pendingDelete.text}&quot;
              </span>{" "}
              will be removed, and links already shared to it will stop
              working. To just hide it, switch it off instead.
            </>
          ) : null
        }
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
