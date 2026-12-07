import { CirclePerson, Group } from "@/types/group";

const time = (iso?: string) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? 0 : t;
};

/** The default Inner Circle first, then the newest. */
const byDefaultThenNewest = (a: Group, b: Group) =>
  Number(!!b.default) - Number(!!a.default) ||
  time(b.createdAt) - time(a.createdAt) ||
  b.id - a.id;

/**
 * Splits the circles a user belongs to into the ones they made ("My circles")
 * and the ones someone else added them to ("Joined"). Another person's
 * Inner Circle is a joined circle like any other, even though it is a
 * default circle.
 */
export function splitCircles(
  groups: Group[],
  userId: number | null,
): { mine: Group[]; joined: Group[] } {
  const mine: Group[] = [];
  const joined: Group[] = [];
  for (const group of groups) {
    if (userId !== null && group.createdBy !== undefined && group.createdBy !== userId) {
      joined.push(group);
    } else {
      mine.push(group);
    }
  }
  return {
    mine: mine.sort(byDefaultThenNewest),
    joined: joined.sort(byDefaultThenNewest),
  };
}

/** "👪 Family", or just the name when the circle has no emoji. */
export const circleLabel = (group: Pick<Group, "name" | "emoji">) =>
  group.emoji?.trim() ? `${group.emoji.trim()} ${group.name}` : group.name;

export const personName = (person?: Pick<CirclePerson, "profileName" | "username"> | null) =>
  person?.profileName?.trim() || person?.username || "Someone";

export const avatarSrc = (picture?: string | null) =>
  picture
    ? picture.startsWith("http")
      ? picture
      : `${process.env.NEXT_PUBLIC_API_URL}/uploads/${picture}`
    : "/default-avatar.png";

/**
 * A soft colour per circle, so cards are easy to tell apart at a glance.
 * Keyed by id, so a circle keeps its colour everywhere.
 */
const CIRCLE_TINTS = [
  { tile: "bg-light-violet text-violet", ring: "ring-violet/15" },
  { tile: "bg-[#FFE4D6] text-[#B85C2E]", ring: "ring-[#B85C2E]/15" },
  { tile: "bg-[#DDF3E7] text-[#2E7D55]", ring: "ring-[#2E7D55]/15" },
  { tile: "bg-[#DCEBFF] text-[#2F5FA7]", ring: "ring-[#2F5FA7]/15" },
  { tile: "bg-[#FFE0EC] text-[#B33A6B]", ring: "ring-[#B33A6B]/15" },
  { tile: "bg-[#FFF3C9] text-[#8A6A00]", ring: "ring-[#8A6A00]/15" },
] as const;

export const circleTint = (id: number) =>
  CIRCLE_TINTS[Math.abs(Math.trunc(id)) % CIRCLE_TINTS.length];

export const memberCountLabel = (count: number) =>
  `${count} ${count === 1 ? "member" : "members"}`;
