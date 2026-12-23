"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { BackIcon } from "@/components/icons";
import withAuth from "@/components/auth/withAuth";
import EditProfileSkeleton from "@/components/profile/edit/EditProfileSkeleton";
import AvatarIdentityCard from "@/components/profile/edit/AvatarIdentityCard";
import ProfileDetailsCard from "@/components/profile/edit/ProfileDetailsCard";
import PersonalSettingsCard from "@/components/profile/edit/PersonalSettingsCard";
import { useEditProfileForm } from "@/components/profile/hooks/useEditProfileForm";

function EditProfilePage() {
  const router = useRouter();
  const form = useEditProfileForm();

  if (form.loading) {
    return <EditProfileSkeleton />;
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6 w-full max-w-[840px] mx-auto min-w-0 px-3.5 sm:px-6 py-4 sm:py-6 overflow-x-hidden pb-20">
      {/* Top Navigation Header */}
      <div className="flex items-center justify-between pb-3 border-b border-light-gray/70 w-full min-w-0 relative">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back to profile"
          className="inline-flex items-center gap-2 text-[13px] sm:text-[14px] font-semibold text-gray hover:text-subtle-black transition-colors cursor-pointer py-1 -ml-1"
        >
          <BackIcon width={9} height={16} className="text-current" />
          <span>Profile</span>
        </button>

        <h1 className="text-[17px] sm:text-[19px] font-bold text-subtle-black tracking-tight text-center flex-1 pr-6">
          Edit Profile
        </h1>
      </div>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-5 sm:gap-6 w-full">
        {/* Card 1: Avatar & Identity Header Card (Peach Gradient matching profile aesthetic) */}
        <AvatarIdentityCard
          avatarUrl={form.avatarUrl}
          displayName={form.displayName}
          personaLabel={form.personaLabel}
          username={form.userProfile?.username}
          hasPreview={form.hasPreview}
          onFileChange={form.handleFileChange}
          onRemovePhoto={form.removePhoto}
          onImageError={form.handleImageError}
        />

        {/* Card 2: Profile Details (Name & Bio) */}
        <ProfileDetailsCard
          profileName={form.profileName}
          onProfileNameChange={form.setProfileName}
          bio={form.bio}
          onBioChange={form.setBio}
        />

        {/* Card 3: Personal Settings (Email, Gender, Phone, Country, State, Birth Date) */}
        <PersonalSettingsCard
          email={form.userProfile?.email || ""}
          gender={form.gender}
          onGenderChange={form.setGender}
          selectedCountryCode={form.selectedCountryCode}
          onCountryCodeChange={form.setSelectedCountryCode}
          phoneNumber={form.phoneNumber}
          onPhoneNumberChange={form.setPhoneNumber}
          country={form.country}
          onCountryChange={form.setCountry}
          stateName={form.stateName}
          onStateNameChange={form.setStateName}
          birthDate={form.birthDate}
          onBirthDateChange={form.setBirthDate}
        />

        {/* Action Buttons Bar */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <Link
            href="/profile"
            className="w-full sm:w-auto px-6 py-3 rounded-full border border-light-gray bg-white hover:bg-light-beige/60 text-gray hover:text-subtle-black font-semibold text-[14px] text-center transition-colors cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={form.submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-violet hover:bg-dark-violet text-white font-semibold text-[14px] sm:text-[15px] transition-all shadow-[0_4px_16px_rgba(93,77,190,0.25)] hover:shadow-[0_6px_22px_rgba(93,77,190,0.35)] cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {form.submitting ? (
              <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Check size={16} />
            )}
            <span>Update Profile Information</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default withAuth(EditProfilePage);
