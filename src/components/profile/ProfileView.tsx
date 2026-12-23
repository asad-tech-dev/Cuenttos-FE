"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Users } from "lucide-react";
import { formatUsername } from "@/lib/api/profile";
import { clearAuth, getCurrentUserId, logoutUser } from "@/lib/api/auth";
import ProfileHeader from "./ProfileHeader";
import ProfileTopBar from "./ProfileTopBar";
import ProfileTabs from "./ProfileTabs";
import ProfileStoriesTab from "./ProfileStoriesTab";
import ProfileFollowListTab from "./ProfileFollowListTab";
import ProfileNotFound from "./ProfileNotFound";
import FollowButton from "./FollowButton";
import DeleteAccountSheet from "./DeleteAccountSheet";
import { useProfileData } from "./hooks/useProfileData";
import { useMoodFilter } from "./hooks/useMoodFilter";
import { useDeleteAccount } from "./hooks/useDeleteAccount";
import { ProfileTab } from "./types";

interface ProfileViewProps {
  userId?: number;
}

/**
 * Profile page body. With no `userId` (or the signed-in user's own id) it is
 * the user's own profile, exactly as before; with another user's id it shows
 * their profile read-only with a follow button — like opening a profile from a
 * username in the mobile app.
 */
export default function ProfileView({ userId: viewedUserId }: ProfileViewProps) {
  const router = useRouter();

  // Whose profile this is. Rendered client-side only (behind withAuth), so
  // reading the signed-in user from storage here is safe.
  const currentUserId = useMemo(() => getCurrentUserId(), []);
  const profileUserId = viewedUserId ?? currentUserId;
  const isSelf = profileUserId != null && profileUserId === currentUserId;

  // Delete-account sheet
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Active tab state
  const [activeTab, setActiveTab] = useState<ProfileTab>("about");

  const profile = useProfileData(profileUserId, isSelf, currentUserId);
  const { selectedMoodId, setSelectedMoodId, availableMoods, filteredCuenttos } =
    useMoodFilter(profile.cuenttos, profileUserId);
  const deleteAccount = useDeleteAccount(profile.userProfile?.email);

  // Opening a different person's profile starts fresh; a reload after a
  // follow change keeps the current tab and filter.
  useEffect(() => {
    setActiveTab("about");
  }, [profileUserId]);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      clearAuth();
      router.push("/login");
    }
  };

  if (profile.profileMissing) {
    return <ProfileNotFound onBack={() => router.back()} />;
  }

  const { userProfile } = profile;

  return (
    <div className="flex flex-col gap-4 sm:gap-6 md:gap-8 w-full max-w-[960px] mx-auto min-w-0 px-3.5 sm:px-6 md:px-8 py-2 sm:py-4 md:py-6 overflow-x-hidden">
      {/* Top Header Bar: Back button, centered username, 3-dots actions menu */}
      <ProfileTopBar
        title={
          userProfile?.username
            ? formatUsername(userProfile.username)
            : "Profile"
        }
        isSelf={isSelf}
        onBack={() => router.back()}
        onEditProfile={() => router.push("/profile/edit")}
        onLogout={handleLogout}
        onDeleteAccount={() => setIsSheetOpen(true)}
      />

      {/* Profile Header (Hero card with peach accent, avatar, badge, bio, stats) */}
      <ProfileHeader
        user={userProfile}
        loading={profile.userLoading}
        cuenttosCount={profile.cuenttos.length}
        followersCount={profile.followers.length}
        followingCount={profile.followings.length}
        onTabSelect={(tab) => setActiveTab(tab)}
        onEditClick={isSelf ? () => router.push("/profile/edit") : undefined}
        action={
          !isSelf && profileUserId != null ? (
            <FollowButton
              userId={profileUserId}
              username={userProfile?.username ?? ""}
              relationship={profile.relationship}
              onChange={profile.changeRelationship}
            />
          ) : undefined
        }
      />

      {/* Tabs Navigation: About, Followers, Following */}
      <div className="flex flex-col gap-4 sm:gap-6 w-full min-w-0">
        <ProfileTabs
          activeTab={activeTab}
          onSelect={setActiveTab}
          cuenttosCount={profile.cuenttos.length}
          followersCount={profile.followers.length}
          followingCount={profile.followings.length}
        />

        {/* Tab 1: About Content */}
        {activeTab === "about" && (
          <ProfileStoriesTab
            isSelf={isSelf}
            loading={profile.cuenttosLoading}
            error={profile.cuenttosError}
            cuenttos={profile.cuenttos}
            filteredCuenttos={filteredCuenttos}
            availableMoods={availableMoods}
            selectedMoodId={selectedMoodId}
            onSelectMood={setSelectedMoodId}
            onCuenttoDeleted={profile.removeCuentto}
          />
        )}

        {/* Tab 2: Followers Content */}
        {activeTab === "followers" && (
          <ProfileFollowListTab
            users={profile.followers}
            loading={profile.followersLoading}
            onFollowChange={profile.setFollowerStatus}
            emptyState={{
              icon: <Users size={24} />,
              title: "No followers yet",
              description: isSelf
                ? "As you share your Cuenttos and engage with others, followers will appear here."
                : "This user has no followers yet.",
              descriptionWidthClass: "max-w-[360px]",
            }}
          />
        )}

        {/* Tab 3: Following Content */}
        {activeTab === "following" && (
          <ProfileFollowListTab
            users={profile.followings}
            loading={profile.followingsLoading}
            onFollowChange={profile.setFollowingStatus}
            emptyState={{
              icon: <Compass size={24} />,
              title: "Not following anyone yet",
              description: isSelf
                ? "Discover interesting writers and explore community stories to connect with others."
                : "This user hasn't followed anyone yet.",
              descriptionWidthClass: "max-w-[380px]",
              action: isSelf && (
                <Link
                  href="/think"
                  className="inline-flex items-center gap-2 mt-4 px-5 py-2 rounded-full border border-violet text-violet hover:bg-violet hover:text-white text-[13px] font-semibold transition-all cursor-pointer"
                >
                  Explore Prompts & Community
                </Link>
              ),
            }}
          />
        )}
      </div>

      <DeleteAccountSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        form={deleteAccount}
      />
    </div>
  );
}
