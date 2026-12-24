"use client";

import withAuth from "@/components/auth/withAuth";
import ProfileView from "@/components/profile/ProfileView";

// The signed-in user's own profile.
function ProfilePage() {
  return <ProfileView />;
}

export default withAuth(ProfilePage);
