"use client";

import { Search } from "lucide-react";
import { SheetTitle } from "@/components/ui/sheet";
import VioletButton from "@/components/buttons/VioletButton";
import { CirclePerson, Group } from "@/types/group";
import { useCircleMemberPicker } from "./hooks/useCircleMemberPicker";
import CircleMemberList from "./members/CircleMemberList";

interface CircleMembersProps {
  group: Group;
  /** Called when the user is finished: after saving, or right away when
   * nobody was picked (a circle may have no members). */
  onDone: () => void;
  onCancel: () => void;
  /**
   * Editing an existing circle: the people already in it. They start ticked,
   * stay listed even if they don't follow you, and unticking one removes
   * them on Done. Left out, the circle is new and starts empty.
   */
  initialMembers?: CirclePerson[];
}

/**
 * Second step of "Create New Circle" (mirrors the mobile app): pick which of
 * your followers join the new circle. Picking nobody is fine — the circle is
 * already created. Whoever shared the prompt you signed up from is listed
 * first too, even before they follow you (the backend allows adding them).
 */
export default function CircleMembers({
  group,
  onDone,
  onCancel,
  initialMembers,
}: CircleMembersProps) {
  const {
    people,
    selected,
    suggested,
    selectedCount,
    loadingFollowers,
    loadError,
    query,
    setQuery,
    saving,
    error,
    noteFor,
    toggle,
    selectAll,
    clearAll,
    handleDone,
  } = useCircleMemberPicker({ group, onDone, initialMembers });

  const circleLabel = group.emoji ? `${group.emoji} ${group.name}` : group.name;

  return (
    <>
      <div className="flex flex-col justify-start items-start flex-1 min-h-0">
        <p className="text-[14px] font-medium text-gray truncate max-w-full">
          {circleLabel}
        </p>
        <SheetTitle className="text-[22px] font-normal text-subtle-black mt-[10px]">
          Choose who is part of your circle{" "}
          <br className="hidden sm:inline" />
          and share exclusive content with them
        </SheetTitle>

        <div className="relative w-full mt-[32px] shrink-0">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            placeholder="Search"
            aria-label="Search followers"
            className="h-[48px] w-full rounded-full border border-gray-9 pl-11 pr-4 text-[16px] text-subtle-black placeholder-gray-7 outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-light-violet"
          />
        </div>

        <div className="flex flex-col gap-5 mt-6 w-full flex-1 min-h-0 overflow-y-auto overscroll-y-contain -mx-1 px-1 pb-6">
          <CircleMemberList
            people={people}
            selected={selected}
            suggested={suggested}
            selectedCount={selectedCount}
            query={query}
            loading={loadingFollowers}
            loadError={loadError}
            noteFor={noteFor}
            onToggle={toggle}
            onClearAll={clearAll}
            onSelectAll={selectAll}
          />
          {error && <p className="text-red-400 w-full text-left">{error}</p>}
        </div>
      </div>
      <div className="flex flex-row justify-end items-center gap-6">
        <p
          className="text-violet text-[14px] font-medium cursor-pointer"
          onClick={onCancel}
        >
          cancel
        </p>
        <VioletButton
          text="Done"
          className="w-[87px]"
          loading={saving}
          type="button"
          onClick={handleDone}
        />
      </div>
    </>
  );
}
