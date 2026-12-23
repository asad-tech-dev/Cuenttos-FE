"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useOutsideDismiss } from "@/hooks/useOutsideDismiss";

interface ProfileActionsMenuProps {
  onEditProfile: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

const MENU_ITEM_CLASS =
  "flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13px] sm:text-[14px] font-medium text-subtle-black transition-colors duration-150 hover:bg-light-beige/70 hover:text-violet";

/**
 * The 3-dots menu on your own profile: Edit Profile, Log Out and Delete
 * Account. Every item closes the menu before running its action.
 */
export default function ProfileActionsMenu({
  onEditProfile,
  onLogout,
  onDeleteAccount,
}: ProfileActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useOutsideDismiss(open, menuRef, () => setOpen(false));

  const select = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        aria-label="Profile actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-[36px] w-[36px] sm:h-[38px] sm:w-[38px] cursor-pointer items-center justify-center rounded-full border border-light-gray/70 bg-white text-subtle-black shadow-xs transition-all duration-150 hover:border-violet hover:text-violet hover:bg-light-beige/30"
      >
        <MoreVertical size={18} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-[42px] z-30 min-w-[200px] origin-top-right overflow-hidden rounded-[14px] border border-light-gray bg-white shadow-[0_12px_36px_rgba(15,15,15,0.12)] p-1.5"
          >
            <button
              type="button"
              role="menuitem"
              onClick={select(onEditProfile)}
              className={MENU_ITEM_CLASS}
            >
              <Pencil size={15} />
              Edit Profile
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={select(onLogout)}
              className={MENU_ITEM_CLASS}
            >
              <LogOut size={15} />
              Log Out
            </button>

            <div className="my-1 border-t border-light-gray/80" />

            <button
              type="button"
              role="menuitem"
              onClick={select(onDeleteAccount)}
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13px] sm:text-[14px] font-medium text-red transition-colors duration-150 hover:bg-red/10"
            >
              <Trash2 size={15} />
              Delete Account
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
