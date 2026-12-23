import { FollowUser } from "@/lib/api/profile";
import CircleMemberRow from "./CircleMemberRow";
import CircleMemberSectionHeader from "./CircleMemberSectionHeader";

interface CircleMemberListProps {
  /** Everyone who can be picked, before the search filter. */
  people: FollowUser[];
  /** Picked people that match the search. */
  selected: FollowUser[];
  /** Not-yet-picked people that match the search. */
  suggested: FollowUser[];
  /** How many people are picked in total, matching the search or not. */
  selectedCount: number;
  /** The search text as typed. */
  query: string;
  loading: boolean;
  /** Your followers couldn't be loaded. */
  loadError: boolean;
  noteFor: (user: FollowUser) => string | undefined;
  onToggle: (id: number) => void;
  onClearAll: () => void;
  onSelectAll: () => void;
}

/**
 * The body of the circle member picker: a loading placeholder, a notice when
 * there is nobody to pick, or the picked and suggested people.
 */
export default function CircleMemberList({
  people,
  selected,
  suggested,
  selectedCount,
  query,
  loading,
  loadError,
  noteFor,
  onToggle,
  onClearAll,
  onSelectAll,
}: CircleMemberListProps) {
  const q = query.trim().toLowerCase();

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2">
            <div className="w-[36px] h-[36px] rounded-full bg-light-gray/60 animate-pulse" />
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-3 w-32 rounded bg-light-gray/60 animate-pulse" />
              <div className="h-3 w-20 rounded bg-light-gray/60 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (loadError && people.length === 0) {
    return (
      <p className="text-[14px] text-gray px-2">
        Could not load your followers. You can still finish and add
        people later.
      </p>
    );
  }

  if (people.length === 0) {
    return (
      <p className="text-[14px] text-gray px-2">
        No followers yet. Only people who follow you can be added to a
        circle — you can finish now and add them later.
      </p>
    );
  }

  return (
    <>
      <section className="flex flex-col gap-1">
        <CircleMemberSectionHeader
          label={`${selectedCount} ${selectedCount > 1 ? "Persons" : "Person"}`}
          action="Clear all"
          onAction={onClearAll}
        />
        {selected.map((user) => (
          <CircleMemberRow
            key={user.id}
            user={user}
            selected
            onToggle={onToggle}
            note={noteFor(user)}
          />
        ))}
      </section>
      <section className="flex flex-col gap-1">
        <CircleMemberSectionHeader
          label="Suggested"
          action="Select all"
          onAction={onSelectAll}
        />
        {suggested.map((user) => (
          <CircleMemberRow
            key={user.id}
            user={user}
            selected={false}
            onToggle={onToggle}
            note={noteFor(user)}
          />
        ))}
        {q && selected.length === 0 && suggested.length === 0 && (
          <p className="text-[14px] text-gray px-2 py-2">
            No followers match &ldquo;{query.trim()}&rdquo;.
          </p>
        )}
        {loadError && (
          <p className="text-[14px] text-gray px-2 py-2">
            Could not load your followers. You can still finish and
            add them later.
          </p>
        )}
      </section>
    </>
  );
}
