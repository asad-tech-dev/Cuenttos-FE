import { BackIcon } from "@/components/icons";
import ProfileActionsMenu from "./ProfileActionsMenu";

interface ProfileTopBarProps {
  title: string;
  /** Your own profile shows the actions menu; others get a spacer. */
  isSelf: boolean;
  onBack: () => void;
  onEditProfile: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

/** Top header bar of a profile: back button, centered username, actions menu. */
export default function ProfileTopBar({
  title,
  isSelf,
  onBack,
  onEditProfile,
  onLogout,
  onDeleteAccount,
}: ProfileTopBarProps) {
  return (
    <div className="flex items-center justify-between gap-3 pb-2 border-b border-light-gray/60 w-full min-w-0">
      <button
        type="button"
        aria-label="Go back"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-semibold text-gray hover:text-subtle-black transition-colors cursor-pointer py-1 shrink-0"
      >
        <BackIcon width={9} height={16} className="text-current" />
        <span className="hidden xs:inline sm:inline">Back</span>
      </button>

      <p className="text-[15px] sm:text-[17px] font-semibold text-subtle-black tracking-tight truncate text-center flex-1 min-w-0 px-2">
        {title}
      </p>

      {isSelf ? (
        <ProfileActionsMenu
          onEditProfile={onEditProfile}
          onLogout={onLogout}
          onDeleteAccount={onDeleteAccount}
        />
      ) : (
        // Keeps the username centred where the actions menu would be.
        <span aria-hidden className="w-[36px] sm:w-[38px] shrink-0" />
      )}
    </div>
  );
}
