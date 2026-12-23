import { ReactNode } from "react";
import { FollowUser } from "@/lib/api/profile";
import UserFollowTile from "./UserFollowTile";

/** What the tab shows when the list is empty. */
export interface FollowListEmptyState {
  icon: ReactNode;
  title: string;
  description: string;
  /** Max-width class of the description, e.g. `max-w-[360px]`. */
  descriptionWidthClass: string;
  /** Optional call to action under the description. */
  action?: ReactNode;
}

interface ProfileFollowListTabProps {
  users: FollowUser[];
  loading: boolean;
  emptyState: FollowListEmptyState;
  onFollowChange: (userId: number, isFollowing: boolean) => void;
}

/** Placeholder rows shown while a followers / following list loads. */
function FollowListSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center justify-between p-3.5 sm:p-4 rounded-[14px] sm:rounded-[16px] border border-light-gray/60 bg-white animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="w-[40px] h-[40px] rounded-full bg-light-gray" />
            <div className="flex flex-col gap-1.5">
              <div className="w-28 sm:w-36 h-4 rounded bg-light-gray" />
              <div className="w-20 h-3 rounded bg-light-gray" />
            </div>
          </div>
          <div className="w-20 h-8 rounded-full bg-light-gray" />
        </div>
      ))}
    </div>
  );
}

/** The Followers or Following tab: a list of user tiles with follow buttons. */
export default function ProfileFollowListTab({
  users,
  loading,
  emptyState,
  onFollowChange,
}: ProfileFollowListTabProps) {
  return (
    <section className="flex flex-col gap-2.5 sm:gap-3 w-full min-w-0 animate-in fade-in duration-200">
      {loading ? (
        <FollowListSkeleton />
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-[20px] sm:rounded-[24px] border border-dashed border-light-gray bg-gradient-to-b from-white to-light-beige/30 p-8 sm:p-12 w-full">
          <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-violet/10 text-violet mb-3">
            {emptyState.icon}
          </div>
          <h3 className="text-[16px] sm:text-[18px] font-bold text-subtle-black">
            {emptyState.title}
          </h3>
          <p
            className={`text-[13px] sm:text-[14px] text-gray mt-1 ${emptyState.descriptionWidthClass} leading-relaxed`}
          >
            {emptyState.description}
          </p>
          {emptyState.action}
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:gap-2.5 w-full">
          {users.map((fUser) => (
            <UserFollowTile
              key={fUser.id}
              user={fUser}
              onFollowChange={onFollowChange}
            />
          ))}
        </div>
      )}
    </section>
  );
}
