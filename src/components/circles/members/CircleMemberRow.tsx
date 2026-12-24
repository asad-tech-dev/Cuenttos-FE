"use client";

import { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { FollowUser } from "@/lib/api/profile";
import { avatarSrc } from "@/lib/circles";

interface CircleMemberRowProps {
  user: FollowUser;
  selected: boolean;
  onToggle: (id: number) => void;
  /** Extra context after the @username, e.g. why they're suggested. */
  note?: string;
}

/** One tickable person in the circle member picker. */
export default function CircleMemberRow({
  user,
  selected,
  onToggle,
  note,
}: CircleMemberRowProps) {
  const [imgError, setImgError] = useState(false);
  const displayName = user.profileName?.trim() || user.username;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={() => onToggle(user.id)}
      className="flex items-center gap-3 w-full p-2 rounded-[8px] text-left cursor-pointer transition-colors hover:bg-gray-6"
    >
      <span className="relative w-[36px] h-[36px] rounded-full overflow-hidden bg-light-gray/40 shrink-0">
        <Image
          src={imgError ? "/default-avatar.png" : avatarSrc(user.profilePicture)}
          alt={displayName}
          fill
          sizes="36px"
          className="object-cover"
          onError={() => setImgError(true)}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-medium text-subtle-black leading-tight">
          {displayName}
        </span>
        <span className="truncate text-[13px] text-gray mt-0.5">
          @{user.username}
          {note && <span className="text-violet"> · {note}</span>}
        </span>
      </span>
      <span
        className={`w-[22px] h-[22px] rounded-full border-2 border-violet flex items-center justify-center shrink-0 transition-colors ${
          selected ? "bg-violet" : "bg-white"
        }`}
      >
        {selected && <Check size={13} strokeWidth={3} className="text-white" />}
      </span>
    </button>
  );
}
