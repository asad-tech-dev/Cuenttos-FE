"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import withAuth from "@/components/auth/withAuth";
import CircleSheets, {
  CircleSheetState,
} from "@/components/circles/CircleSheets";
import CirclesPageLayout from "@/components/circles/CirclesPageLayout";
import CircleBackLink from "@/components/circles/detail/CircleBackLink";
import CircleCuenttosSection from "@/components/circles/detail/CircleCuenttosSection";
import CircleDetailHeader from "@/components/circles/detail/CircleDetailHeader";
import CircleDetailSkeleton from "@/components/circles/detail/CircleDetailSkeleton";
import CircleLoadErrorState from "@/components/circles/detail/CircleLoadErrorState";
import CircleMembersSection from "@/components/circles/detail/CircleMembersSection";
import { useCircleDetail } from "@/components/circles/hooks/useCircleDetail";

function CircleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const circleId = Number(params?.id);

  const {
    userId,
    circle,
    cuenttos,
    loading,
    loadError,
    cuenttosFailed,
    load,
    retry,
    removeCuentto,
  } = useCircleDetail(circleId);
  const [sheet, setSheet] = useState<CircleSheetState>(null);
  const [showAllMembers, setShowAllMembers] = useState(false);

  const isOwner =
    !!circle && userId !== null && circle.createdBy === userId;
  const backHref = circle && !isOwner ? "/circles?tab=joined" : "/circles";
  const backLink = <CircleBackLink href={backHref} />;

  if (loading) {
    return (
      <CirclesPageLayout>
        {backLink}
        <CircleDetailSkeleton />
      </CirclesPageLayout>
    );
  }

  if (loadError || !circle) {
    return (
      <CirclesPageLayout>
        {backLink}
        <CircleLoadErrorState loadError={loadError} onRetry={retry} />
      </CirclesPageLayout>
    );
  }

  const members = circle.members.map((m) => m.user);
  const canEdit = isOwner && !circle.default;
  const manageMembers = () => setSheet({ kind: "members", circle });

  return (
    <CirclesPageLayout>
      {backLink}

      {/* Header */}
      <CircleDetailHeader
        circle={circle}
        isOwner={isOwner}
        canEdit={canEdit}
        memberCount={members.length}
        cuenttoCount={cuenttosFailed ? null : cuenttos.length}
        onManageMembers={manageMembers}
        onEdit={() => setSheet({ kind: "edit", circle })}
        onDelete={() => setSheet({ kind: "delete", circle })}
      />

      {/* Members */}
      <CircleMembersSection
        creator={circle.creator}
        members={members}
        userId={userId}
        isOwner={isOwner}
        showAll={showAllMembers}
        onToggleShowAll={() => setShowAllMembers((v) => !v)}
        onAddPeople={manageMembers}
      />

      {/* Cuenttos */}
      <CircleCuenttosSection
        circle={circle}
        cuenttos={cuenttos}
        failed={cuenttosFailed}
        isOwner={isOwner}
        onRetry={() => void load()}
        onCuenttoDeleted={removeCuentto}
      />

      <CircleSheets
        state={sheet}
        setState={setSheet}
        onChanged={() => void load()}
        onDeleted={() => router.replace("/circles")}
      />
    </CirclesPageLayout>
  );
}

export default withAuth(CircleDetailPage);
