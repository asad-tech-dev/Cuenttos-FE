import { ChevronDown, UserPlus } from "lucide-react";
import { memberCountLabel } from "@/lib/circles";
import { CirclePerson } from "@/types/group";
import CirclePersonLink from "./CirclePersonLink";

/** How many people the Members card shows before "Show all". */
const MEMBERS_PREVIEW = 6;

interface CircleMembersSectionProps {
  creator?: CirclePerson | null;
  members: CirclePerson[];
  /** The signed-in user, marked "You" in the list. */
  userId: number | null;
  isOwner: boolean;
  /** Everyone is listed, not just the first few. */
  showAll: boolean;
  onToggleShowAll: () => void;
  onAddPeople: () => void;
}

/** The Members card: the creator first, then everyone in the circle. */
export default function CircleMembersSection({
  creator,
  members,
  userId,
  isOwner,
  showAll,
  onToggleShowAll,
  onAddPeople,
}: CircleMembersSectionProps) {
  const people: { person: CirclePerson; isCreator: boolean }[] = [
    ...(creator ? [{ person: creator, isCreator: true }] : []),
    ...members.map((person) => ({ person, isCreator: false })),
  ];
  const shownPeople = showAll ? people : people.slice(0, MEMBERS_PREVIEW);
  const hiddenCount = people.length - shownPeople.length;

  return (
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
            onClick={onAddPeople}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-violet transition-colors duration-200 hover:bg-light-violet/50 cursor-pointer"
          >
            <UserPlus size={15} />
            Add people
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 xl:grid-cols-3">
        {shownPeople.map(({ person, isCreator }) => (
          <CirclePersonLink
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
          onClick={onToggleShowAll}
          aria-expanded={showAll}
          className="mx-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-violet transition-colors duration-200 hover:bg-light-violet/50 cursor-pointer"
        >
          {showAll ? "Show less" : `Show ${hiddenCount} more`}
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 ${showAll ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </section>
  );
}
