import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  fetchUserProfile,
  updateUserProfile,
  UserProfile,
} from "@/lib/api/profile";
import { getCurrentUserId } from "@/lib/api/auth";
import {
  DEFAULT_COUNTRY,
  Country,
  parsePhoneNumber,
} from "@/lib/constants/countries";
import { DEFAULT_AVATAR, profilePictureUrl } from "@/lib/media";

/**
 * State and handlers for the Edit Profile form: loads the signed-in user's
 * profile into the fields, tracks a newly picked avatar, and saves everything
 * as multipart form data before returning to /profile.
 */
export function useEditProfileForm() {
  const router = useRouter();

  // Loading states
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Form states matching fields
  const [profileName, setProfileName] = useState("");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");
  const [selectedCountryCode, setSelectedCountryCode] = useState<Country>(DEFAULT_COUNTRY);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState("United States (US)");
  const [stateName, setStateName] = useState("");
  const [birthDate, setBirthDate] = useState("");

  // Avatar upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Load user data on mount
  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId != null) {
      fetchUserProfile(userId)
        .then((user) => {
          setUserProfile(user);
          setProfileName(user.profileName?.trim() || user.username || "");
          setBio(user.profileDescription || "");
          setGender(user.gender || "");

          if (user.phone) {
            const parsed = parsePhoneNumber(user.phone);
            setSelectedCountryCode(parsed.country);
            setPhoneNumber(parsed.localNumber);
          }

          if (user.country) {
            setCountry(user.country);
          }
          if (user.state) {
            setStateName(user.state);
          }
          if (user.birthDate) {
            setBirthDate(user.birthDate.split("T")[0]);
          }
        })
        .catch((err) => {
          console.error("Failed to load profile:", err);
          toast.error("Failed to load profile details.");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Handle avatar selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setImgError(false);
    }
  };

  const removePhoto = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  const handleImageError = () => setImgError(true);

  // Current avatar URL
  const rawPicture = userProfile?.profilePicture;
  const avatarUrl = previewUrl
    ? previewUrl
    : rawPicture && !imgError
      ? profilePictureUrl(rawPicture)
      : DEFAULT_AVATAR;

  const displayName = profileName.trim() || userProfile?.username || "User";
  const personaLabel = userProfile?.profileLabel?.trim() || "Funny Cuentter";

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const fullPhone = phoneNumber.trim()
        ? `${selectedCountryCode.dialCode} ${phoneNumber.trim()}`
        : "";

      const updatePayload = {
        username: userProfile?.username,
        profileName: profileName.trim() || userProfile?.username,
        profileDescription: bio.trim(),
        profileLabel: personaLabel,
        gender: gender.trim(),
        phone: fullPhone,
        country: country.trim(),
        state: stateName.trim(),
        birthDate: birthDate.trim(),
      };

      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
      }
      formData.append("data", JSON.stringify(updatePayload));

      const success = await updateUserProfile(formData);
      if (success) {
        toast.success("Profile updated successfully!");
        router.push("/profile");
      } else {
        toast.error("Failed to update profile. Please try again.");
      }
    } catch (err: unknown) {
      console.error("Error updating profile:", err);
      toast.error("An error occurred while updating profile.");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    loading,
    submitting,
    userProfile,
    profileName,
    setProfileName,
    bio,
    setBio,
    gender,
    setGender,
    selectedCountryCode,
    setSelectedCountryCode,
    phoneNumber,
    setPhoneNumber,
    country,
    setCountry,
    stateName,
    setStateName,
    birthDate,
    setBirthDate,
    hasPreview: Boolean(previewUrl),
    handleFileChange,
    removePhoto,
    handleImageError,
    avatarUrl,
    displayName,
    personaLabel,
    handleSubmit,
  };
}
