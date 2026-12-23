import { CirclePerson } from "@/types/group";
import { avatarSrc, personName } from "@/lib/circles";

interface AvatarStackProps {
  people: CirclePerson[];
  max?: number;
  size?: number;
}

/** Overlapping avatars of the first few people, then "+N" for the rest. */
export default function AvatarStack({
  people,
  max = 4,
  size = 28,
}: AvatarStackProps) {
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
