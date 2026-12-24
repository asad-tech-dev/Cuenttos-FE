import { BookOpen, Pencil, Trash2, UserPlus, UsersRound } from "lucide-react";
import { avatarSrc, memberCountLabel, personName } from "@/lib/circles";
import { GroupDetail } from "@/types/group";
import CircleEmoji from "../CircleEmoji";
import CircleHero from "../CircleHero";

interface CircleDetailHeaderProps {
  circle: GroupDetail;
  /** The signed-in user made this circle. */
  isOwner: boolean;
  /** Edit and Delete are offered (owner, and not a default circle). */
  canEdit: boolean;
  memberCount: number;
  /** How many Cuenttos are shared with it; null when they failed to load. */
  cuenttoCount: number | null;
  onManageMembers: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** The violet banner of a circle's page: who made it, totals and actions. */
export default function CircleDetailHeader({
  circle,
  isOwner,
  canEdit,
  memberCount,
  cuenttoCount,
  onManageMembers,
  onEdit,
  onDelete,
}: CircleDetailHeaderProps) {
  return (
    <CircleHero>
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
              {memberCountLabel(memberCount)}
            </span>
            {cuenttoCount !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] sm:text-[13px] text-white ring-1 ring-white/15">
                <BookOpen size={14} />
                {cuenttoCount}{" "}
                {cuenttoCount === 1 ? "Cuentto" : "Cuenttos"}
              </span>
            )}
          </div>
        </div>
      </div>

      {isOwner && (
        <div className="grid grid-cols-2 gap-2.5 border-t border-white/15 pt-5 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onManageMembers}
            className="col-span-2 inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-violet shadow-[0_8px_20px_rgba(20,10,40,0.18)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <UserPlus size={16} />
            Manage members
          </button>
          {canEdit && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-white/25 cursor-pointer"
              >
                <Pencil size={15} />
                Edit
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-red hover:text-white cursor-pointer"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </CircleHero>
  );
}
