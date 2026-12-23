"use client";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Eye, EyeOff, Check } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Checkbox } from "@radix-ui/react-checkbox";
import VioletButton from "@/components/buttons/VioletButton";
import { RegisterFormData,registerSchema } from "@/lib/schemas/auth";
import { registerUser, loginUser, storeToken, storeIsAdmin } from "@/lib/api/auth";
import { isSafeRedirectPath } from "@/lib/safeRedirect";
import { clearReferrer, readReferrer } from "@/lib/referrer";
import { markWalkthroughPending } from "@/lib/walkthrough";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema), mode: "onChange" });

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
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Signup failed. Please try again."
        );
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
        {...register("username")}
        placeholder="Username"
        className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-[360px] h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
      />
      {errors.username && (
        <p className="text-red-400 text-left w-full">
          {errors.username.message}
        </p>
      )}

      <input
        {...register("email")}
        placeholder="Email"
        className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-[360px] h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
      />
      {errors.email && (
        <p className="text-red-400 text-left w-full">{errors.email.message}</p>
      )}

      <div className="relative w-[360px]">
        <input
          {...register("password")}
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          className="border border-white border-[1px] text-[16px] text-white bg-none outline-none w-[360px] h-[56px] rounded-[8px] px-4 placeholder-white autofill-transparent"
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
          onCheckedChange={(checked) => setValue("terms", checked === true)}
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
        <Link
          href={
            redirect
              ? `/login?redirect=${encodeURIComponent(redirect)}`
              : "/login"
          }
        >
          <span className="text-violet cursor-pointer"> Sign In here </span>
        </Link>
      </p>
    </form>
  );
}
