"use client";

import axios from "axios";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  ClipboardList,
  Lightbulb,
  MessageSquareText,
  ChevronDown,
  LogOut,
  Compass,
  UsersRound,
} from "lucide-react";
import {
  ThinkIcon,
  WriteIcon,
  ShareNavIcon,
  FavouriteIcon,
  ProfileIcon,
} from "@/components/icons";
import { getIsAdmin, logoutUser, clearAuth } from "@/lib/api/auth";
import { useMobileNav } from "@/contexts/MobileNavContext";
import { WALKTHROUGH_START_EVENT } from "@/lib/walkthrough";
import { ICON_SIZE, ICON_SLOT, ICON_STROKE } from "./sidebarIcon";
import SidebarFeedbackLink, { FEEDBACK_HREF } from "./SidebarFeedbackLink";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isOpen, close } = useMobileNav();

  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  useEffect(() => {
    setIsAdmin(getIsAdmin());
  }, [pathname]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutUser();
      clearAuth();
      toast.success("Logged out successfully", {
        position: "top-center",
        style: {
          background: "#FFFFFF",
          color: "#191c1d",
          borderRadius: "8px",
          fontSize: "14px",
          padding: "16px",
        },
      });
      router.replace("/login");
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || "Logout failed. Please try again."
        : "Logout failed. Please try again.";
      toast.error(message, {
        position: "top-center",
        style: {
          background: "#FFFFFF",
          color: "#b91c1c",
          borderRadius: "8px",
          fontSize: "14px",
          padding: "16px",
        },
      });
      setIsLoggingOut(false);
    }
  };

  const menuItems = [
    { name: "Think", href: "/think", Icon: ThinkIcon },
    { name: "Write", href: "/write", Icon: WriteIcon },
    { name: "Share", href: "/share", Icon: ShareNavIcon },
    // A circle's own page (/circles/12) keeps Circles highlighted.
    { name: "Circles", href: "/circles", Icon: UsersRound, matchSubpaths: true },
    { name: "Saved", href: "/saved", Icon: FavouriteIcon },
    { name: "Profile", href: "/profile", Icon: ProfileIcon },
  ];

  const adminItems = [
    {
      name: "Manage Questions",
      href: "/admin/manage-questions",
      Icon: ClipboardList,
    },
    {
      name: "Manage Think",
      href: "/admin/think",
      Icon: Lightbulb,
    },
    {
      name: "User Feedback",
      href: "/admin/feedback",
      Icon: MessageSquareText,
    },
  ];

  const isAdminSectionActive = adminItems.some((item) =>
    pathname.startsWith(item.href),
  );

  const [isAdminOpen, setIsAdminOpen] = useState(isAdminSectionActive);

  useEffect(() => {
    if (isAdminSectionActive) setIsAdminOpen(true);
  }, [isAdminSectionActive]);

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 top-[55px] z-30 bg-black/40 transition-opacity duration-300 lg:hidden ${
          isOpen
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={close}
        aria-hidden="true"
      />
      <div
        className={`flex flex-col w-[256px] fixed left-0 top-[55px] lg:top-[20px] lg:py-[35px] z-40 pl-8 bg-white border-r border-light-gray overflow-y-auto transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{ height: "calc(100vh - 55px)" }}
      >
      {/* Centered by auto margins rather than justify-center: identical when
          the menu fits, but on a short screen it starts at the top and
          scrolls instead of cutting off the first items. From lg the panel
          starts behind the header, so equal top and bottom padding (which
          leaves the centre unchanged) keeps an overflowing menu below it. */}
      <div className="my-auto pt-[10px]">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (!!item.matchSubpaths && pathname.startsWith(`${item.href}/`));

          return (
            <Link key={item.href} href={item.href} onClick={close}>
              <div
                data-tour={`nav-${item.name.toLowerCase()}`}
                className={`relative flex items-center gap-4 px-4 w-[200px] h-[56px] transition-all duration-300 rounded-[100px] cursor-pointer
                ${isActive ? "text-black font-semibold" : "text-gray"}
              `}
              >
                <span className={ICON_SLOT}>
                  <item.Icon
                    size={ICON_SIZE}
                    strokeWidth={ICON_STROKE}
                    className={isActive ? "text-black" : "text-gray"}
                  />
                </span>
                <p className="text-[14px] font-semibold">{item.name}</p>
                {isActive && (
                  <div className="absolute right-[30px] w-2 h-2 rounded-full bg-violet"></div>
                )}
              </div>
            </Link>
          );
        })}

        {isAdmin && (
          <div className="mt-[16px] mb-[16px]">
            <button
              type="button"
              onClick={() => setIsAdminOpen((prev) => !prev)}
              aria-expanded={isAdminOpen}
              aria-controls="admin-submenu"
              className={`relative flex items-center gap-4 px-4 w-[200px] h-[48px] rounded-[100px] transition-all duration-300 cursor-pointer ${
                isAdminSectionActive
                  ? "text-black font-semibold"
                  : "text-gray hover:text-black"
              }`}
            >
              <span className={ICON_SLOT}>
                <ShieldCheck
                  size={ICON_SIZE}
                  strokeWidth={ICON_STROKE}
                  className={isAdminSectionActive ? "text-violet" : "text-gray"}
                />
              </span>
              <p className="text-[14px] font-semibold flex-1 text-left">
                Admin
              </p>
              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${
                  isAdminOpen ? "rotate-180 text-violet" : "text-gray-7"
                }`}
              />
            </button>

            <div
              id="admin-submenu"
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isAdminOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-1 pt-1 pl-3">
                  {adminItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link key={item.href} href={item.href} onClick={close}>
                        <div
                          className={`relative flex items-center gap-3 px-3 w-[188px] h-[44px] rounded-[100px] transition-all duration-300 cursor-pointer ${
                            isActive
                              ? "text-black font-semibold"
                              : "text-gray hover:text-black"
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 bg-violet" />
                          )}
                          <span className={ICON_SLOT}>
                            <item.Icon
                              size={ICON_SIZE}
                              strokeWidth={ICON_STROKE}
                              className={isActive ? "text-black" : "text-gray"}
                            />
                          </span>
                          <p className="text-[12px] font-semibold">
                            {item.name}
                          </p>
                          {isActive && (
                            <div className="absolute right-[18px] w-2 h-2 rounded-full bg-violet"></div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          className={`${isAdmin ? "" : "mt-[16px]"} pt-[12px] border-t border-light-gray w-[200px]`}
        >
          <SidebarFeedbackLink
            active={pathname === FEEDBACK_HREF}
            onNavigate={close}
          />
          <button
            type="button"
            data-tour="nav-tour"
            onClick={() =>
              window.dispatchEvent(new Event(WALKTHROUGH_START_EVENT))
            }
            className="group relative flex items-center gap-4 px-4 w-[200px] h-[56px] rounded-[100px] transition-all duration-300 cursor-pointer text-gray hover:text-black"
          >
            <span className={ICON_SLOT}>
              <Compass
                size={ICON_SIZE}
                strokeWidth={ICON_STROKE}
                className="text-gray group-hover:text-black transition-colors duration-300"
              />
            </span>
            <p className="text-[14px] font-semibold">Take the tour</p>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-label="Logout"
            className={`group relative flex items-center gap-4 px-4 w-[200px] h-[56px] rounded-[100px] transition-all duration-300 cursor-pointer text-gray hover:text-[#b91c1c] disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            <span className={ICON_SLOT}>
              <LogOut
                size={ICON_SIZE}
                strokeWidth={ICON_STROKE}
                className="text-gray group-hover:text-[#b91c1c] transition-colors duration-300"
              />
            </span>

            <p className="text-[14px] font-semibold">Logout</p>
          </button>
        </div>
      </div>
      </div>
    </>
  );
}
