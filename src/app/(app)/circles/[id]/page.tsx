"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Pencil,
  PenLine,
  Trash2,
  UserPlus,
  UsersRound,
} from "lucide-react";
import checkAuth from "@/HOC/checkAuth";
import CuenttoFeedCard from "@/app/components/ui/cuenttos/cuenttoFeedCard";
import { SkeletonCuenttoFeed } from "@/app/components/skeletons/CuenttoFeed";
import { CircleEmoji } from "@/app/components/circles/CircleCard";
import CircleSheets, {
  CircleSheetState,
} from "@/app/components/circles/CircleSheets";
import { fetchGroupCuenttos, fetchGroupDetail } from "@/lib/api/group";
import { getCurrentUserId } from "@/lib/api/auth";
import { profilePath } from "@/lib/api/profile";
import { avatarSrc, memberCountLabel, personName } from "@/lib/circles";
import { CirclePerson, GroupDetail } from "@/types/group";
import { Cuentto } from "@/types/cuentto";

type LoadError = "not-found" | "no-access" | "failed";

/** How many people the Members card shows before "Show all". */
const MEMBERS_PREVIEW = 6;

const PAGE_CLASS =
  "flex flex-col gap-6 sm:gap-8 px-4 sm:px-6 md:px-[60px] lg:px-[90px] py-2 pb-10 overflow-x-hidden";

function Person({
  person,
  isCreator,
  isYou,
}: {
  person: CirclePerson;
  isCreator?: boolean;
  isYou?: boolean;
}) {
  return (
    <Link
      href={profilePath(person)}
      className="flex min-w-0 items-center gap-3 rounded-[14px] p-2.5 transition-colors duration-200 hover:bg-gray-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
    >
      <img
        src={avatarSrc(person.profilePicture)}
        alt=""
        onError={(e) => {
          e.currentTarget.src = "/default-avatar.png";
        }}
        className={`h-[44px] w-[44px] shrink-0 rounded-full object-cover bg-light-gray/40 ${
          isCreator ? "ring-2 ring-violet ring-offset-2" : ""
        }`}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[14px] font-semibold text-subtle-black">
            {personName(person)}
          </span>
          {isYou && (
            <span className="shrink-0 rounded-full bg-gray-6 px-2 py-0.5 text-[10px] font-semibold text-dark-gray">
              You
            </span>
          )}
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[12px] text-gray">
            @{person.username}
          </span>
          {isCreator && (
            <span className="shrink-0 rounded-full bg-light-violet px-2 py-0.5 text-[10px] font-semibold text-violet">
              Creator
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}

function StateCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex w-full max-w-[984px] flex-col items-center justify-center rounded-[24px] border border-dashed border-light-gray bg-gray-5 px-6 py-14 text-center sm:py-20">
      <div className="relative flex h-[96px] w-[120px] items-center justify-center">
        <span className="absolute left-0 top-3 h-[64px] w-[64px] rounded-full bg-light-violet" />
        <span className="absolute right-0 top-3 h-[64px] w-[64px] rounded-full bg-[#FFE4D6]" />
        <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-gray-5 bg-white text-violet shadow-[0_8px_24px_rgba(93,77,190,0.15)]">
          <UsersRound size={30} />
        </span>
      </div>
      <h1 className="mt-5 text-[20px] sm:text-[22px] font-semibold text-dark-violet">
        {title}
      </h1>
      <p className="mt-2 max-w-[420px] text-[14px] sm:text-[15px] leading-[22px] text-gray">
        {body}
      </p>
      {children}
    </div>
  );
}

function CircleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const circleId = Number(params?.id);

  const [userId, setUserId] = useState<number | null>(null);
  const [circle, setCircle] = useState<GroupDetail | null>(null);
  const [cuenttos, setCuenttos] = useState<Cuentto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadError | null>(null);
  const [cuenttosFailed, setCuenttosFailed] = useState(false);
  const [sheet, setSheet] = useState<CircleSheetState>(null);

  useEffect(() => {
    setUserId(getCurrentUserId());
  }, []);

  const load = useCallback(async () => {
    if (!Number.isInteger(circleId) || circleId <= 0) {
      setLoadError("not-found");
      setLoading(false);
      return;
    }
    const [detailResult, cuenttosResult] = await Promise.allSettled([
      fetchGroupDetail(circleId),
      fetchGroupCuenttos(circleId),
    ]);
    if (detailResult.status === "rejected") {
      const status = axios.isAxiosError(detailResult.reason)
        ? detailResult.reason.response?.status
        : undefined;
      setLoadError(status === 404 || status === 400 ? "not-found" : "failed");
      setLoading(false);
      return;
    }
    setCircle(detailResult.value);
    if (cuenttosResult.status === "fulfilled") {
      setCuenttos(cuenttosResult.value);
      setCuenttosFailed(false);
      setLoadError(null);
    } else {
      const status = axios.isAxiosError(cuenttosResult.reason)
        ? cuenttosResult.reason.response?.status
        : undefined;
      // Only members may open a circle; someone removed from it gets 403.
      if (status === 403) setLoadError("no-access");
      else {
        setCuenttosFailed(true);
        setLoadError(null);
      }
    }
    setLoading(false);
  }, [circleId]);

  useEffect(() => {
    void load();
  }, [load]);

  const [showAllMembers, setShowAllMembers] = useState(false);

  const isOwner =
    !!circle && userId !== null && circle.createdBy === userId;
  const backHref = circle && !isOwner ? "/circles?tab=joined" : "/circles";

  const backLink = (
    <Link
      href={backHref}
      className="inline-flex h-[36px] w-fit items-center gap-2 rounded-full border border-light-gray bg-white pl-3 pr-4 text-[13px] font-semibold text-dark-gray transition-colors duration-200 hover:border-gray-9 hover:text-subtle-black"
    >
      <ArrowLeft size={15} />
      Circles
    </Link>
  );

  if (loading) {
    return (
      <div className={PAGE_CLASS}>
        {backLink}
        <div
          aria-label="Loading circle"
          className="h-[260px] sm:h-[240px] w-full max-w-[984px] rounded-[24px] bg-gray-6 animate-pulse"
        />
        <div className="h-[150px] w-full max-w-[984px] rounded-[20px] bg-gray-6 animate-pulse" />
        <SkeletonCuenttoFeed />
      </div>
    );
  }

  if (loadError || !circle) {
    const copy: Record<LoadError, { title: string; body: string }> = {
      "not-found": {
        title: "Circle not found",
        body: "This circle may have been deleted.",
      },
      "no-access": {
        title: "You're not in this circle",
        body: "Only its members can see it. You may have been removed from it.",
      },
      failed: {
        title: "Couldn't load this circle",
        body: "Please check your connection and try again.",
      },
    };
    const { title, body } = copy[loadError ?? "failed"];
    return (
      <div className={PAGE_CLASS}>
        {backLink}
        <StateCard title={title} body={body}>
          <div className="mt-6 flex flex-col-reverse items-center gap-3 sm:flex-row">
            <Link
              href="/circles"
              className="inline-flex h-[44px] items-center justify-center rounded-[100px] border border-light-gray bg-white px-6 text-[14px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6"
            >
              Back to circles
            </Link>
            {loadError === "failed" && (
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void load();
                }}
                className="inline-flex h-[44px] items-center justify-center rounded-[100px] bg-violet px-6 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-violet-3 cursor-pointer"
              >
                Try again
              </button>
            )}
          </div>
        </StateCard>
      </div>
    );
  }

  const members = circle.members.map((m) => m.user);
  const canEdit = isOwner && !circle.default;
  const people: { person: CirclePerson; isCreator: boolean }[] = [
    ...(circle.creator ? [{ person: circle.creator, isCreator: true }] : []),
    ...members.map((person) => ({ person, isCreator: false })),
  ];
  const shownPeople = showAllMembers
    ? people
    : people.slice(0, MEMBERS_PREVIEW);
  const hiddenCount = people.length - shownPeople.length;

  return (
    <div className={PAGE_CLASS}>
      {backLink}

      {/* Header */}
      <section className="relative w-full max-w-[984px] overflow-hidden rounded-[24px] bg-violet px-5 py-7 sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-12 h-[200px] w-[200px] rounded-full border-[28px] border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 right-16 h-[220px] w-[220px] rounded-full bg-white/5"
        />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <CircleEmoji circle={circle} size="lg" tone="onViolet" />
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {isOwner ? "Your circle" : "Joined circle"}
                </span>
                {circle.default && (
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-violet">
                    Default
                  </span>
                )}
              </div>
              <h1 className="break-words text-[26px] sm:text-[32px] font-semibold leading-[1.15] text-white">
                {circle.name}
              </h1>
              {circle.description && (
                <p className="max-w-[620px] whitespace-pre-line break-words text-[14px] sm:text-[15px] leading-[22px] text-white/80">
                  {circle.description}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-[12px] sm:text-[13px] text-white ring-1 ring-white/15">
                  <img
                    src={avatarSrc(circle.creator?.profilePicture)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = "/default-avatar.png";
                    }}
                    className="h-[24px] w-[24px] shrink-0 rounded-full object-cover bg-white/20"
                  />
                  <span className="truncate">
                    {isOwner ? (
                      "You created this circle"
                    ) : (
                      <>
                        Created by{" "}
                        <span className="font-semibold">
                          {personName(circle.creator)}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] sm:text-[13px] text-white ring-1 ring-white/15">
                  <UsersRound size={14} />
                  {memberCountLabel(members.length)}
                </span>
                {!cuenttosFailed && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] sm:text-[13px] text-white ring-1 ring-white/15">
                    <BookOpen size={14} />
                    {cuenttos.length}{" "}
                    {cuenttos.length === 1 ? "Cuentto" : "Cuenttos"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {isOwner && (
            <div className="grid grid-cols-2 gap-2.5 border-t border-white/15 pt-5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => setSheet({ kind: "members", circle })}
                className="col-span-2 inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-violet shadow-[0_8px_20px_rgba(20,10,40,0.18)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <UserPlus size={16} />
                Manage members
              </button>
              {canEdit && (
                <>
                  <button
                    type="button"
                    onClick={() => setSheet({ kind: "edit", circle })}
                    className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-white/25 cursor-pointer"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheet({ kind: "delete", circle })}
                    className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-red hover:text-white cursor-pointer"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Members */}
      <section className="flex w-full max-w-[984px] flex-col gap-4 rounded-[20px] border border-light-gray bg-white p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="flex items-center gap-2 text-[17px] sm:text-[18px] font-semibold text-subtle-black">
            Members
            <span
              title={memberCountLabel(members.length)}
              className="rounded-full bg-light-violet px-2 py-0.5 text-[12px] font-semibold text-violet tabular-nums"
            >
              {members.length}
            </span>
          </h2>
          {isOwner && (
            <button
              type="button"
              onClick={() => setSheet({ kind: "members", circle })}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-violet transition-colors duration-200 hover:bg-light-violet/50 cursor-pointer"
            >
              <UserPlus size={15} />
              Add people
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 xl:grid-cols-3">
          {shownPeople.map(({ person, isCreator }) => (
            <Person
              key={`${isCreator ? "c" : "m"}-${person.id}`}
              person={person}
              isCreator={isCreator}
              isYou={person.id === userId}
            />
          ))}
        </div>
        {members.length === 0 && (
          <p className="rounded-[14px] bg-gray-5 px-4 py-3 text-[13px] sm:text-[14px] text-gray">
            {isOwner
              ? "Nobody is in this circle yet. Add people with Manage members."
              : "Nobody else is in this circle yet."}
          </p>
        )}
        {people.length > MEMBERS_PREVIEW && (
          <button
            type="button"
            onClick={() => setShowAllMembers((v) => !v)}
            aria-expanded={showAllMembers}
            className="mx-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-violet transition-colors duration-200 hover:bg-light-violet/50 cursor-pointer"
          >
            {showAllMembers ? "Show less" : `Show ${hiddenCount} more`}
            <ChevronDown
              size={15}
              className={`transition-transform duration-200 ${showAllMembers ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </section>

      {/* Cuenttos */}
      <section className="flex w-full max-w-[984px] flex-col gap-4">
        <h2 className="flex items-center gap-2 px-1 text-[17px] sm:text-[18px] font-semibold text-subtle-black">
          Shared with this circle
          {!cuenttosFailed && cuenttos.length > 0 && (
            <span className="rounded-full bg-light-violet px-2 py-0.5 text-[12px] font-semibold text-violet tabular-nums">
              {cuenttos.length}
            </span>
          )}
        </h2>
        {cuenttosFailed ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[16px] border border-red/40 bg-red/5 px-5 py-4">
            <p className="text-[14px] text-dark-red">
              Could not load the Cuenttos shared with this circle.
            </p>
            <button
              type="button"
              onClick={() => void load()}
              className="shrink-0 inline-flex items-center justify-center h-[40px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-semibold cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : cuenttos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-light-gray bg-gray-5 px-6 py-12 text-center">
            <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-light-violet text-violet">
              <BookOpen size={26} />
            </span>
            <h3 className="mt-4 text-[18px] font-semibold text-dark-violet">
              Nothing shared yet
            </h3>
            <p className="mt-2 max-w-[420px] text-[14px] leading-[22px] text-gray">
              {isOwner
                ? "Cuenttos you share with this circle will show up here for everyone in it."
                : `When ${personName(circle.creator)} shares a Cuentto with this circle, it will show up here.`}
            </p>
            {isOwner && (
              <Link
                href={`/cuentto/create?back=${encodeURIComponent(`/circles/${circle.id}`)}`}
                className="mt-6 inline-flex h-[44px] items-center justify-center gap-2 rounded-[100px] bg-violet px-6 text-[14px] font-semibold text-white whitespace-nowrap transition-colors duration-200 hover:bg-violet-3"
              >
                <PenLine size={16} />
                Write a Cuentto
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-[20px]">
            {cuenttos.map((cuentto) => (
              <CuenttoFeedCard
                key={cuentto.id}
                cuentto={cuentto}
                onDeleted={(id) =>
                  setCuenttos((prev) => prev.filter((c) => c.id !== id))
                }
              />
            ))}
          </div>
        )}
      </section>

      <CircleSheets
        state={sheet}
        setState={setSheet}
        onChanged={() => void load()}
        onDeleted={() => router.replace("/circles")}
      />
    </div>
  );
}

export default checkAuth(CircleDetailPage);
