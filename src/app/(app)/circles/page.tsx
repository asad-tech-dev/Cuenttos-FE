"use client";

import { useState } from "react";
import withAuth from "@/components/auth/withAuth";
import CircleCard, { CircleAction } from "@/components/circles/CircleCard";
import CircleSheets, {
  CircleSheetState,
} from "@/components/circles/CircleSheets";
import CircleRetryBanner from "@/components/circles/CircleRetryBanner";
import CirclesPageLayout from "@/components/circles/CirclesPageLayout";
import NewCircleTile from "@/components/circles/NewCircleTile";
import { useCirclesList } from "@/components/circles/hooks/useCirclesList";
import {
  CirclesTab,
  useCirclesTab,
} from "@/components/circles/hooks/useCirclesTab";
import CirclesEmptyState from "@/components/circles/list/CirclesEmptyState";
import CirclesGridSkeleton from "@/components/circles/list/CirclesGridSkeleton";
import CirclesListHeader from "@/components/circles/list/CirclesListHeader";
import CirclesTabs from "@/components/circles/list/CirclesTabs";
import { Group } from "@/types/group";

function CirclesPage() {
  const { tab, selectTab } = useCirclesTab();
  const {
    mine,
    joined,
    details,
    detailsLoading,
    error,
    refreshing,
    showSkeleton,
    peopleCount,
    load,
    refresh,
  } = useCirclesList();
  const [sheet, setSheet] = useState<CircleSheetState>(null);

  const counts: Record<CirclesTab, number> = {
    mine: mine.length,
    joined: joined.length,
  };
  const visible = tab === "mine" ? mine : joined;

  const openCreate = () => setSheet({ kind: "create" });

  const handleAction = (action: CircleAction, circle: Group) => {
    if (action === "members") setSheet({ kind: "members", circle });
    else if (action === "edit") setSheet({ kind: "edit", circle });
    else setSheet({ kind: "delete", circle });
  };

  return (
    <CirclesPageLayout>
      {/* Header */}
      <CirclesListHeader
        counts={counts}
        peopleCount={peopleCount}
        showSkeleton={showSkeleton}
        refreshing={refreshing}
        onRefresh={refresh}
        onCreate={openCreate}
      />

      {/* Tabs */}
      <CirclesTabs
        tab={tab}
        counts={counts}
        showSkeleton={showSkeleton}
        onSelect={selectTab}
      />

      <div
        id="circles-panel"
        role="tabpanel"
        aria-labelledby={`circles-tab-${tab}`}
        className="w-full max-w-[984px]"
      >
        {error && (
          <CircleRetryBanner
            className="mb-5"
            message={error}
            onRetry={refresh}
          />
        )}

        {showSkeleton ? (
          <CirclesGridSkeleton />
        ) : !error && visible.length === 0 ? (
          <CirclesEmptyState tab={tab} onCreate={openCreate} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {visible.map((circle) => (
              <CircleCard
                key={circle.id}
                circle={circle}
                detail={
                  details[circle.id] ?? (detailsLoading ? undefined : null)
                }
                isOwner={tab === "mine"}
                onAction={handleAction}
              />
            ))}
            {tab === "mine" && !error && <NewCircleTile onClick={openCreate} />}
          </div>
        )}
      </div>

      <CircleSheets
        state={sheet}
        setState={setSheet}
        onChanged={() => void load()}
        onDeleted={() => void load()}
      />
    </CirclesPageLayout>
  );
}

export default withAuth(CirclesPage);
