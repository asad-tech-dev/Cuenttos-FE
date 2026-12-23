"use client";

import { useState } from "react";
import { toast } from "sonner";
import { toggleFollowUser } from "@/lib/api/profile";
import { Relationship } from "./types";

interface FollowButtonProps {
  userId: number;
  username: string;
  relationship: Relationship | null;
  onChange: (next: Relationship) => void;
}

/**
 * Follow / Following / Requested button shown on someone else's profile
 * (mirrors the mobile profile header). Toggling uses the same endpoint as the
 * follower tiles; the backend decides between following and a request based
 * on the account's privacy.
 */
export default function FollowButton({
  userId,
  username,
  relationship,
  onChange,
}: FollowButtonProps) {
  const [busy, setBusy] = useState(false);
  const isFollowing = relationship === "following";
  const isPending = relationship === "pending";

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { relationship: next } = await toggleFollowUser(userId);
      const status: Relationship =
        next === "following" || next === "pending" ? next : "none";
      onChange(status);
      if (status === "following") toast.success(`Following @${username}`);
      else if (status === "pending") toast.success("Follow request sent");
      else toast.info(isPending ? "Follow request cancelled" : `Unfollowed @${username}`);
    } catch (err: unknown) {
      console.error("Error toggling follow:", err);
      toast.error("Could not update follow status. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy || relationship === null}
      className={`inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer rounded-[12px] px-4 h-[36px] text-[13px] font-semibold transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${
        isFollowing || isPending
          ? "border border-light-gray bg-white text-subtle-black hover:border-violet hover:text-violet"
          : "bg-violet text-white hover:bg-dark-violet shadow-[0_2px_8px_rgba(93,77,190,0.25)]"
      }`}
    >
      {busy ? (
        <span className="inline-block h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : isFollowing ? (
        "Following"
      ) : isPending ? (
        "Requested"
      ) : (
        "Follow"
      )}
    </button>
  );
}
