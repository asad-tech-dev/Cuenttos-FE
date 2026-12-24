"use client";
import axios from "axios";
import VioletButton from "@/components/buttons/VioletButton";
import DisableableLink from "@/components/common/DisableableLink";
import { showToast } from "@/components/toasts/AppToast";
import { useSyncAuthPending } from "@/contexts/AuthPendingContext";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import { Eye, EyeOff } from "lucide-react";
import { loginUser, storeToken, storeIsAdmin } from "@/lib/api/auth";
import { useSearchParams, useRouter } from "next/navigation";
import { LoginFormData, loginSchema } from "@/lib/schemas/auth";
import { isSafeRedirectPath } from "@/lib/safeRedirect";

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    // Validation messages appear only when Sign In is clicked, never while
    // typing. Editing a field hides its message until the next click.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirect = isSafeRedirectPath(rawRedirect) ? rawRedirect : null;

  // While signing in, the header's Sign In / Register buttons are locked too.
  useSyncAuthPending(loading);
  // Idle links keep their exact original classes; while signing in they
  // look and behave disabled.
  const linkCursor = loading
    ? "cursor-not-allowed opacity-50"
    : "cursor-pointer";

  // Someone who is still signed in (e.g. reopening the site after closing the
  // tab) is sent straight on by SessionRestoreGate on the login page, which
  // covers this form before it's ever painted.

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setError(null);
    try {
      const { token, isAdmin } = await loginUser(data);
      if (token) {
        storeToken(token);
        storeIsAdmin(Boolean(isAdmin));
        router.push(redirect || "/share");
      }
    } catch (err: unknown) {
      if (
        axios.isAxiosError(err) &&
        err.response &&
        err.response.status >= 400
      ) {
        // The API answered with an error (4xx/5xx, e.g. unknown email or wrong
        // password): show its message in a toast instead of under the inputs.
        showToast({
          variant: "error",
          title: "Sign in failed",
          description:
            err.response.data?.message || "Login failed. Please try again.",
        });
      } else if (axios.isAxiosError(err)) {
        // No response at all (e.g. offline): keep the inline message.
        setError("Login failed. Please try again.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col w-full gap-4"
    >
      <input
        {...register("email", { onChange: () => clearErrors("email") })}
        placeholder="Email"
        className="border border-white text-white text-[16px] bg-none outline-none h-[56px] rounded-[8px] w-full px-4 placeholder-white autofill-transparent"
      />
      {errors.email && (
        <p className="text-red-400 text-left w-full">{errors.email.message}</p>
      )}

      <div className="relative w-full">
        <input
          {...register("password", {
            onChange: () => clearErrors("password"),
          })}
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          className="border border-white text-white bg-none outline-none text-[16px] h-[56px] rounded-[8px] w-full px-4 placeholder-white autofill-transparent"
        />
        <button
          type="button"
          onClick={togglePasswordVisibility}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white cursor-pointer"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {errors.password && (
        <p className="text-red-400 text-left w-full">
          {errors.password.message}
        </p>
      )}
      {error && <p className="text-red-400 w-full text-left">{error}</p>}
      {/* The link wraps only the text, so the empty space beside it on the
          full-width row isn't clickable. */}
      <p className="text-violet mt-[10px] text-[14px] font-medium w-full text-right">
        <DisableableLink
          href="/forgot-password"
          disabled={loading}
          className={linkCursor}
        >
          Forgot Your Password?
        </DisableableLink>
      </p>
      <div className="flex flex-row gap-4 mt-[16px]  justify-start">
        <VioletButton
          text="Sign In"
          className="w-[92px] text-[14px]"
          loading={loading}
          type="submit"
        />
      </div>
      <p className="text-white mt-[16px] text-[14px] font-normal w-full text-left">
        Don’t have an account?{" "}
        <DisableableLink
          disabled={loading}
          href={
            redirect
              ? `/register?redirect=${encodeURIComponent(redirect)}`
              : "/register"
          }
        >
          <span className={`text-violet ${linkCursor}`}>Register here </span>
        </DisableableLink>
      </p>
    </form>
  );
}
