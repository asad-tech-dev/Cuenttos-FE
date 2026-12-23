"use client";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Eye, EyeOff, Check } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Checkbox } from "@radix-ui/react-checkbox";
import VioletButton from "@/components/buttons/VioletButton";
import DisableableLink from "@/components/common/DisableableLink";
import { useSyncAuthPending } from "@/contexts/AuthPendingContext";
import { showToast } from "@/components/toasts/AppToast";
import { RegisterFormData,registerSchema } from "@/lib/schemas/auth";
import { registerUser, loginUser, storeToken, storeIsAdmin } from "@/lib/api/auth";
import { isSafeRedirectPath } from "@/lib/safeRedirect";
import { clearReferrer, readReferrer } from "@/lib/referrer";
import { markWalkthroughPending } from "@/lib/walkthrough";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    // Validation messages appear only when Create Account is clicked, never
    // while typing. Editing a field hides its message until the next click.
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
  // Set by the guest sign-up pop-up: a brand-new account goes through the
  // standard onboarding (/interest) before landing on `redirect`.
  const withOnboarding = searchParams.get("onboarding") === "1";

  // While registering, the header's Sign In / Register buttons are locked too.
  useSyncAuthPending(loading);
  // Idle links keep their exact original classes; while registering they
  // look and behave disabled.
  const linkCursor = loading
    ? "cursor-not-allowed opacity-50"
    : "cursor-pointer";

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    setError(null);
    try {
      await registerUser({ ...data, referrer: readReferrer() ?? undefined });
      clearReferrer();
      // New account: show the walkthrough once onboarding is done.
      markWalkthroughPending(data.email);
      if (redirect) {
        try {
          const { token, isAdmin } = await loginUser({
            email: data.email,
            password: data.password,
          });
          if (token) {
            storeToken(token);
            storeIsAdmin(Boolean(isAdmin));
            router.push(
              withOnboarding
                ? `/interest?redirect=${encodeURIComponent(redirect)}`
                : redirect,
            );
            return;
          }
        } catch {
          // Fall back to login page with redirect preserved
        }
      }
      router.push(
        redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/interest",
      );
    } catch (err: unknown) {
      if (
        axios.isAxiosError(err) &&
        err.response &&
        err.response.status >= 400
      ) {
        // The API answered with an error (4xx/5xx, e.g. email or username
        // already taken): show its message in a toast instead of inline.
        showToast({
          variant: "error",
          title: "Registration failed",
          description:
            err.response.data?.message || "Signup failed. Please try again.",
        });
      } else if (axios.isAxiosError(err)) {
        // No response at all (e.g. offline): keep the inline message.
        setError("Signup failed. Please try again.");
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
        {...register("username", {
          onChange: () => clearErrors("username"),
        })}
        placeholder="Username"
        className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-full max-w-[360px] h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
      />
      {errors.username && (
        <p className="text-red-400 text-left w-full">
          {errors.username.message}
        </p>
      )}

      <input
        {...register("email", { onChange: () => clearErrors("email") })}
        placeholder="Email"
        className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-full max-w-[360px] h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
      />
      {errors.email && (
        <p className="text-red-400 text-left w-full">{errors.email.message}</p>
      )}

      <div className="relative w-full max-w-[360px]">
        <input
          {...register("password", {
            onChange: () => clearErrors("password"),
          })}
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-full h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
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

      <div className="flex items-start mt-[12px] space-x-4">
        <Checkbox
          id="terms"
          className="peer w-[20px] h-[20px] flex justify-center items-center border-[1px] border-white rounded-[4px] text-transparent cursor-pointer
             data-[state=checked]:bg-white data-[state=checked]:text-[20px] data-[state=checked]:text-violet"
          checked={watch("terms") || false}
          onCheckedChange={(checked) => {
            setValue("terms", checked === true);
            clearErrors("terms");
          }}
        >
          <Check />
        </Checkbox>
        <label htmlFor="terms" className="text-white text-[14px]">
          I agree to the{" "}
          <span className="text-violet cursor-pointer">Terms & Conditions</span>{" "}
          and <br />
          <span className="text-violet cursor-pointer">Privacy Policy</span>
        </label>
      </div>
      {errors.terms && (
        <p className="text-red-400 text-left">{errors.terms.message}</p>
      )}
      {error && <p className="text-red-400 w-full text-left">{error}</p>}
      <div className="flex flex-row gap-4 mt-[16px] justify-start">
        <VioletButton
          text="Create Account"
          className="w-[154px] text-[14px]"
          loading={loading}
          type="submit"
        />
      </div>

      <p className="text-white mt-[16px] text-[14px] font-normal w-full text-left">
        Already have an account?{" "}
        <DisableableLink
          disabled={loading}
          href={
            redirect
              ? `/login?redirect=${encodeURIComponent(redirect)}`
              : "/login"
          }
        >
          <span className={`text-violet ${linkCursor}`}> Sign In here </span>
        </DisableableLink>
      </p>
    </form>
  );
}
