"use client";

import ListSkeleton from "./shared/ListSkeleton";
import LoadErrorPanel from "./shared/LoadErrorPanel";
import ManagerIntro from "./shared/ManagerIntro";
import DeleteConfirmDialog from "./shared/DeleteConfirmDialog";
import ChallengeForm from "./challenge/ChallengeForm";
import ChallengeCard from "./challenge/ChallengeCard";
import ChallengeEmptyState from "./challenge/ChallengeEmptyState";
import { useChallengeManager } from "./challenge/useChallengeManager";

/** Admin "Challenge" tab: the active-challenge list and its form. */
export default function ChallengeManager() {
  const {
    challenges,
    liveId,
    loading,
    error,
    load,
    form,
    setForm,
    saving,
    togglingId,
    pendingDelete,
    setPendingDelete,
    deleting,
    startCreate,
    startEdit,
    handleSave,
    handleToggle,
    confirmDelete,
  } = useChallengeManager();

  // Skeletons belong to the first paint only. A refresh after a mutation
  // keeps the existing cards on screen, which is what stops the flicker.
  if (loading && challenges.length === 0) {
    return (
      <ListSkeleton
        className="flex flex-col gap-4"
        heights={["h-[56px]", "h-[132px]", "h-[132px]"]}
      />
    );
  }

  if (error) {
    return <LoadErrorPanel message={error} onRetry={load} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <ManagerIntro
        showCreate={!form}
        createLabel="New challenge"
        onCreate={startCreate}
      >
        Only one challenge can be active at a time, and that is the one shown
        on Think while it&apos;s inside its dates. Creating a challenge or
        turning one on switches the others off.
      </ManagerIntro>

      {form && (
        <ChallengeForm
          form={form}
          challenges={challenges}
          saving={saving}
          onChange={setForm}
          onCancel={() => setForm(null)}
          onSave={handleSave}
        />
      )}

      {challenges.length === 0 ? (
        <ChallengeEmptyState />
      ) : (
        <ul className="flex flex-col gap-4">
          {challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              isLive={challenge.id === liveId}
              toggling={togglingId === challenge.id}
              onToggle={handleToggle}
              onEdit={startEdit}
              onDelete={setPendingDelete}
            />
          ))}
        </ul>
      )}

      <DeleteConfirmDialog
        open={pendingDelete !== null}
        onCancel={() => setPendingDelete(null)}
        title="Delete challenge?"
        description={
          pendingDelete ? (
            <>
              This will permanently delete{" "}
              <span className="font-semibold text-subtle-black">
                “{pendingDelete.title}”
              </span>
              . This action cannot be undone.
            </>
          ) : null
        }
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
