import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { z } from "zod";
import CustomToast from "@/components/toasts/CustomToast";
import { clearAuth, readTokenClaims } from "@/lib/api/auth";
import { API_URL, getAccessToken } from "@/lib/api/client";

const schema = z.object({
  password: z.string().min(1, "Password is required"),
});

/** The delete-account form's values. */
export type DeleteAccountFormData = z.infer<typeof schema>;

/** The signed-in user's email from the access token ("" when unavailable). */
const emailFromToken = (): string => {
  try {
    const token = getAccessToken();
    return token ? (readTokenClaims(token).email as string) : "";
  } catch {
    return "";
  }
};

/**
 * Form state and submit handler for deleting the signed-in account: confirms
 * with the password, then signs out and goes to /login. Call it from the page
 * component (not the sheet) so finishing a deletion re-renders the whole page.
 */
export function useDeleteAccount(email: string | undefined) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeleteAccountFormData>({
    resolver: zodResolver(schema),
    mode: "onChange",
  });
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const onSubmit = async (data: DeleteAccountFormData) => {
    setLoading(true);
    setError(null);
    try {
      const emailToUse = email || emailFromToken();

      await axios.post(
        `${API_URL}/api/profile/delete`,
        {
          email: emailToUse,
          password: data.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      CustomToast({ title: "Account deleted successfully." });
      clearAuth();
      router.push("/login");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Account deletion failed. Please check your password and try again.",
        );
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    register,
    submit: handleSubmit(onSubmit),
    errors,
    showPassword,
    togglePasswordVisibility,
    loading,
    error,
  };
}

/** What `useDeleteAccount` returns: the form the delete-account sheet renders. */
export type DeleteAccountForm = ReturnType<typeof useDeleteAccount>;
