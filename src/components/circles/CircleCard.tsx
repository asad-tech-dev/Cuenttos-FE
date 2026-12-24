"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Group, GroupDetail } from "@/types/group";
import { avatarSrc, memberCountLabel, personName } from "@/lib/circles";
import AvatarStack from "./AvatarStack";
import CircleCardMenu, { CircleAction } from "./CircleCardMenu";
import CircleEmoji from "./CircleEmoji";

export type { CircleAction } from "./CircleCardMenu";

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

/** One circle in the Circles list. The whole card opens the circle. */
export default function CircleCard({
  circle,
  detail,
  isOwner,
  onAction,
}: CircleCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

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
          <CircleCardMenu
            circleName={circle.name}
            open={menuOpen}
            onToggle={() => setMenuOpen((open) => !open)}
            onClose={() => setMenuOpen(false)}
            canEdit={canEdit}
            onSelect={act}
          />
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
