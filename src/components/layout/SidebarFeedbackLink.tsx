import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";
import { ICON_SIZE, ICON_SLOT, ICON_STROKE } from "./sidebarIcon";

export const FEEDBACK_HREF = "/feedback";

interface SidebarFeedbackLinkProps {
  active: boolean;
  onNavigate: () => void;
}

/**
 * "Feedback" in the sidebar's lower group: styled like "Take the tour", with
 * the same active state (bold label, violet dot) as the main menu.
 */
export default function SidebarFeedbackLink({
  active,
  onNavigate,
}: SidebarFeedbackLinkProps) {
  return (
    <Link
      href={FEEDBACK_HREF}
      onClick={onNavigate}
      data-tour="nav-feedback"
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center gap-4 px-4 w-[200px] h-[56px] rounded-[100px] transition-all duration-300 cursor-pointer ${
        active ? "text-black" : "text-gray hover:text-black"
      }`}
    >
      <span className={ICON_SLOT}>
        <MessageSquareHeart
          size={ICON_SIZE}
          strokeWidth={ICON_STROKE}
          className={`transition-colors duration-300 ${
            active ? "text-black" : "text-gray group-hover:text-black"
          }`}
        />
      </span>
      <p className="text-[14px] font-semibold">Feedback</p>
      {active && (
        <span className="absolute right-[30px] w-2 h-2 rounded-full bg-violet" />
      )}
    </Link>
  );
}
