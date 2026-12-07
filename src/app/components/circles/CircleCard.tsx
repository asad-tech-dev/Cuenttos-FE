"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { OptionIcon } from "../icons";
import { CirclePerson, Group, GroupDetail } from "@/types/group";
import {
  avatarSrc,
  circleTint,
  memberCountLabel,
  personName,
} from "@/lib/circles";

export type CircleAction = "members" | "edit" | "delete";

interface CircleCardProps {
  circle: Group;
  /**
   * Creator and members: undefined while loading, null if they couldn't be
   * loaded (the card then just leaves them out).
   */
  detail: GroupDetail | null | undefined;
  /** The signed-in user made this circle (can manage, edit, delete it). */
  isOwner: boolean;
  onAction?: (action: CircleAction, circle: Group) => void;
}

/**
 * The circle's emoji in a rounded tile, or a people icon when it has none.
 * "tint" uses the circle's own soft colour; "onViolet" is for the violet
 * header cards.
 */
export function CircleEmoji({
  circle,
  size = "md",
  tone = "tint",
}: {
  circle: Pick<Group, "emoji"> & { id?: number };
  size?: "md" | "lg";
  tone?: "tint" | "onViolet";
}) {
  const box =
    size === "lg"
      ? "h-[72px] w-[72px] sm:h-[84px] sm:w-[84px] rounded-[22px] text-[36px] sm:text-[42px]"
      : "h-[52px] w-[52px] rounded-[16px] text-[26px]";
  const colours =
    tone === "onViolet"
      ? "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm"
      : `${circleTint(circle.id ?? 0).tile} ring-1 ${circleTint(circle.id ?? 0).ring}`;
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center ${box} ${colours}`}
    >
      {circle.emoji?.trim() || (
        <UsersRound size={size === "lg" ? 34 : 24} strokeWidth={2} />
      )}
    </span>
  );
}

export function AvatarStack({
  people,
  max = 4,
  size = 28,
}: {
  people: CirclePerson[];
  max?: number;
  size?: number;
}) {
  if (people.length === 0) return null;
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const dims = { width: size, height: size, minWidth: size };
  return (
    <span className="flex items-center -space-x-2">
      {shown.map((p) => (
        <img
          key={p.id}
          src={avatarSrc(p.profilePicture)}
          alt={personName(p)}
          title={personName(p)}
          onError={(e) => {
            e.currentTarget.src = "/default-avatar.png";
          }}
          style={dims}
          className="rounded-full border-2 border-white object-cover bg-light-gray/40"
        />
      ))}
      {extra > 0 && (
        <span
          style={{ height: size, minWidth: size }}
          className="flex items-center justify-center rounded-full border-2 border-white bg-light-violet px-1 text-[10px] font-semibold text-violet"
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

/** Dashed tile at the end of "My circles" that starts a new circle. */
export function NewCircleTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[176px] w-full flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-violet/25 bg-light-violet/15 p-6 text-center transition-all duration-200 hover:border-violet/60 hover:bg-light-violet/35 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30"
    >
      <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white text-violet shadow-[0_6px_16px_rgba(93,77,190,0.15)] transition-transform duration-200 group-hover:scale-105">
        <Plus size={22} strokeWidth={2.5} />
      </span>
      <span className="text-[15px] font-semibold text-violet">
        Start a new circle
      </span>
      <span className="max-w-[240px] text-[13px] leading-[19px] text-gray">
        Family, close friends, a book club: share with just the people who
        matter.
      </span>
    </button>
  );
}

/** One circle in the Circles list. The whole card opens the circle. */
export default function CircleCard({
  circle,
  detail,
  isOwner,
  onAction,
}: CircleCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const act = (action: CircleAction) => {
    setMenuOpen(false);
    onAction?.(action, circle);
  };

  const members = detail?.members.map((m) => m.user) ?? [];
  const creator = detail?.creator ?? null;
  // Default circles (each person's Inner Circle) can't be renamed or deleted.
  const canEdit = isOwner && !circle.default;

  return (
    <div
      className={`group relative flex min-h-[176px] w-full flex-col gap-4 rounded-[20px] border border-light-gray bg-white p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-[0_14px_36px_rgba(37,16,58,0.08)] ${
        menuOpen ? "z-20" : ""
      }`}
    >
      <div className="flex items-start gap-4">
        <CircleEmoji circle={circle} />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/circles/${circle.id}`}
              className="min-w-0 truncate text-[16px] sm:text-[17px] font-semibold leading-[22px] text-subtle-black after:absolute after:inset-0 after:rounded-[20px] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-violet/40"
            >
              {circle.name}
            </Link>
            {circle.default && (
              <span className="shrink-0 rounded-full bg-violet px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                Default
              </span>
            )}
          </div>
          {!isOwner && creator && (
            <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-gray">
              <img
                src={avatarSrc(creator.profilePicture)}
                alt=""
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.png";
                }}
                className="h-[18px] w-[18px] shrink-0 rounded-full object-cover bg-light-gray/40"
              />
              <span className="truncate">
                Created by{" "}
                <span className="font-semibold text-subtle-black">
                  {personName(creator)}
                </span>
              </span>
            </span>
          )}
        </div>

        {isOwner && onAction && (
          <div className="relative z-10 -mr-1 -mt-1 shrink-0" ref={menuRef}>
            <button
              type="button"
              aria-label={`Actions for ${circle.name}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className={`flex h-[36px] w-[36px] items-center justify-center rounded-full text-subtle-black transition-colors duration-200 hover:bg-gray-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet/30 ${
                menuOpen ? "bg-gray-6" : ""
              }`}
            >
              <OptionIcon width={4} height={16} />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[42px] z-30 min-w-[210px] overflow-hidden rounded-[14px] border border-light-gray bg-white p-1 shadow-[0_16px_40px_rgba(15,15,15,0.12)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => act("members")}
                  className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-subtle-black transition-colors duration-150 hover:bg-gray-6 cursor-pointer"
                >
                  <UserPlus size={16} className="text-violet" />
                  Manage members
                </button>
                {canEdit && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => act("edit")}
                      className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-subtle-black transition-colors duration-150 hover:bg-gray-6 cursor-pointer"
                    >
                      <Pencil size={16} className="text-gray" />
                      Edit circle
                    </button>
                    <div className="mx-2 my-1 h-px bg-light-gray" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => act("delete")}
                      className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-red transition-colors duration-150 hover:bg-red/5 cursor-pointer"
                    >
                      <Trash2 size={16} />
                      Delete circle
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {circle.description ? (
        <p className="line-clamp-2 text-[13px] sm:text-[14px] leading-[20px] text-gray">
          {circle.description}
        </p>
      ) : (
        <p className="text-[13px] sm:text-[14px] leading-[20px] text-gray-7 italic">
          No description
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-light-gray/80 pt-4">
        {detail ? (
          <span className="flex min-w-0 items-center gap-2.5">
            <AvatarStack people={members} />
            <span className="truncate text-[13px] font-medium text-dark-gray">
              {memberCountLabel(members.length)}
            </span>
          </span>
        ) : detail === undefined ? (
          <span
            aria-label="Loading members"
            className="h-[28px] w-[130px] rounded-full bg-gray-6 animate-pulse"
          />
        ) : (
          <span className="text-[13px] text-gray">Open to see members</span>
        )}
        <span
          aria-hidden
          className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-gray-6 text-subtle-black transition-all duration-200 group-hover:bg-violet group-hover:text-white"
        >
          <ArrowRight
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </div>
  );
}
