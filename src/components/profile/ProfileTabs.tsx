import { motion } from "motion/react";
import { ProfileTab } from "./types";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onSelect: (tab: ProfileTab) => void;
  cuenttosCount: number;
  followersCount: number;
  followingCount: number;
}

/** The profile's tab bar: About, Followers and Following, each with a count. */
export default function ProfileTabs({
  activeTab,
  onSelect,
  cuenttosCount,
  followersCount,
  followingCount,
}: ProfileTabsProps) {
  const tabs: { id: ProfileTab; label: string; count: number }[] = [
    { id: "about", label: "About", count: cuenttosCount },
    { id: "followers", label: "Followers", count: followersCount },
    { id: "following", label: "Following", count: followingCount },
  ];

  return (
    <div
      role="tablist"
      aria-label="Profile tabs"
      className="flex items-center gap-4 sm:gap-8 md:gap-10 overflow-x-auto hide-scrollbar w-full py-1"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {tabs.map(({ id, label, count }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`flex items-center gap-1.5 sm:gap-2 pb-2.5 text-[14px] sm:text-[16px] font-semibold transition-all duration-200 cursor-pointer relative shrink-0 whitespace-nowrap px-1 sm:px-2 border-0 outline-none ${
              isActive
                ? "text-subtle-black"
                : "text-gray hover:text-subtle-black"
            }`}
          >
            {label}
            <span
              className={`text-[11px] sm:text-[12px] font-medium px-2 py-0.5 rounded-full transition-colors ${
                isActive
                  ? "bg-violet/10 text-violet"
                  : "bg-light-gray/50 text-gray"
              }`}
            >
              {count}
            </span>
            {isActive && (
              <motion.div
                layoutId="profileTabIndicator"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-violet rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
