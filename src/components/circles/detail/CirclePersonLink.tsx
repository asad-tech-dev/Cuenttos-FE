import Link from "next/link";
import { profilePath } from "@/lib/api/profile";
import { avatarSrc, personName } from "@/lib/circles";
import { CirclePerson } from "@/types/group";

interface CirclePersonLinkProps {
  person: CirclePerson;
  /** Marks the circle's creator with a ring and a "Creator" badge. */
  isCreator?: boolean;
  /** Marks the signed-in user with a "You" badge. */
  isYou?: boolean;
}

/** One person in a circle's Members card, linking to their profile. */
export default function CirclePersonLink({
  person,
  isCreator,
  isYou,
}: CirclePersonLinkProps) {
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
