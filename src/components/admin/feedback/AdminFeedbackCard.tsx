import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, Trash2 } from "lucide-react";
import { AdminFeedbackItem } from "@/lib/api/adminFeedback";
import { profilePath } from "@/lib/api/profile";
import { DEFAULT_AVATAR, profilePictureUrl } from "@/lib/media";
import {
  CATEGORY_OPTIONS,
  RATING_OPTIONS,
} from "@/components/feedback/feedbackOptions";

// Longer messages start collapsed so the list stays easy to scan.
const PREVIEW_CHARS = 320;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

interface AdminFeedbackCardProps {
  item: AdminFeedbackItem;
  /** Asks to delete this feedback (the caller confirms first). */
  onDelete?: (item: AdminFeedbackItem) => void;
}

/** One piece of feedback: who sent it, its topic and rating, and the message. */
export default function AdminFeedbackCard({
  item,
  onDelete,
}: AdminFeedbackCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { user } = item;
  const topic = CATEGORY_OPTIONS.find((option) => option.value === item.category);
  const rating = RATING_OPTIONS.find((option) => option.value === item.rating);
  const long = item.message.length > PREVIEW_CHARS;
  const message =
    long && !expanded
      ? `${item.message.slice(0, PREVIEW_CHARS).trimEnd()}…`
      : item.message;
  const avatar =
    user.profilePicture && !imgError
      ? profilePictureUrl(user.profilePicture)
      : DEFAULT_AVATAR;
  const replyHref = `mailto:${user.email}?subject=${encodeURIComponent(
    "Re: your Cuentto feedback",
  )}`;

  return (
    <article className="flex flex-col gap-4 rounded-[16px] border border-light-gray bg-white p-4 sm:p-5 transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(93,77,190,0.06)]">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-light-gray/40">
            <Image
              src={avatar}
              alt=""
              fill
              sizes="40px"
              className="object-cover"
              onError={() => setImgError(true)}
            />
          </div>
          <div className="min-w-0">
            <Link
              href={profilePath(user)}
              className="block truncate text-[14px] font-semibold text-subtle-black hover:text-violet"
            >
              @{user.username}
            </Link>
            <p className="truncate text-[12px] text-gray">{user.email}</p>
          </div>
        </div>
        <time
          dateTime={item.createdAt}
          className="shrink-0 text-[12px] font-medium text-gray sm:pt-1"
        >
          {formatDate(item.createdAt)}
        </time>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {topic && (
          <span className="inline-flex items-center gap-1.5 h-[28px] px-3 rounded-full bg-light-violet text-violet text-[12px] font-semibold">
            <topic.Icon size={13} aria-hidden />
            {topic.label}
          </span>
        )}
        {rating ? (
          <span className="inline-flex items-center gap-1.5 h-[28px] px-3 rounded-full border border-light-gray text-dark-gray text-[12px] font-semibold">
            <rating.Icon size={13} aria-hidden className="text-violet" />
            {rating.value}/5 · {rating.label}
          </span>
        ) : (
          <span className="inline-flex items-center h-[28px] px-3 rounded-full bg-gray-6 text-gray text-[12px] font-medium">
            Not rated
          </span>
        )}
      </div>

      <p className="whitespace-pre-wrap break-words text-[14px] leading-[22px] text-subtle-black">
        {message}
      </p>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        {long ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
            className="text-[13px] font-semibold text-violet hover:underline cursor-pointer"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={`Delete feedback from @${user.username}`}
              className="inline-flex items-center gap-2 h-[34px] px-4 rounded-full border border-light-gray text-[12px] font-semibold text-dark-gray transition-colors duration-200 hover:border-red/40 hover:bg-red/5 hover:text-dark-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red/30"
            >
              <Trash2 size={14} aria-hidden />
              Delete
            </button>
          )}
          <a
            href={replyHref}
            className="inline-flex items-center gap-2 h-[34px] px-4 rounded-full border border-light-gray text-[12px] font-semibold text-subtle-black transition-colors duration-200 hover:bg-gray-6"
          >
            <Mail size={14} aria-hidden />
            Reply by email
          </a>
        </div>
      </footer>
    </article>
  );
}
