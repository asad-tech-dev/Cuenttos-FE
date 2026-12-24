"use client";

import { AlertTriangle, Eye, EyeOff, X } from "lucide-react";
import { BackIcon } from "@/components/icons";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DeleteAccountForm } from "./hooks/useDeleteAccount";

interface DeleteAccountSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Form state from `useDeleteAccount`, owned by the page. */
  form: DeleteAccountForm;
}

const DELETED_ITEMS = [
  "All your cuenttos, public and private",
  "Your drafts saved on this device",
  "Your circles, followers and following",
  "Your saved cuenttos and comments",
];

/** Delete Account Sheet (Matched to mobile app design reference). */
export default function DeleteAccountSheet({
  open,
  onOpenChange,
  form,
}: DeleteAccountSheetProps) {
  const {
    register,
    submit,
    errors,
    showPassword,
    togglePasswordVisibility,
    loading,
    error,
  } = form;

  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        hideCloseButton
        className="bg-white flex flex-col justify-between h-full border-none !max-w-none !w-full sm:!max-w-[460px] p-5 sm:p-7 border-l border-light-gray overflow-y-auto"
      >
        <div className="flex flex-col gap-5 sm:gap-6">
          {/* Drawer Header: Back button on left, Title centered, Close button on right */}
          <div className="flex items-center justify-between pb-3 border-b border-light-gray/60 relative">
            <button
              type="button"
              onClick={close}
              aria-label="Back"
              className="p-1.5 -ml-1.5 text-subtle-black hover:text-gray transition-colors cursor-pointer rounded-full hover:bg-light-gray/30"
            >
              <BackIcon width={10} height={18} className="text-current" />
            </button>
            <SheetTitle className="text-[17px] font-semibold text-subtle-black absolute left-1/2 -translate-x-1/2">
              Delete Account
            </SheetTitle>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="p-1.5 -mr-1.5 text-gray hover:text-subtle-black transition-colors cursor-pointer rounded-full hover:bg-light-gray/30"
            >
              <X size={18} />
            </button>
          </div>

          {/* Warning Banner Card */}
          <div className="flex items-start gap-3 rounded-[14px] bg-[#FEF2F2] border border-[#FCA5A5]/60 p-3.5 sm:p-4">
            <AlertTriangle
              className="text-[#DC2626] shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-[13px] sm:text-[13.5px] leading-relaxed text-[#991B1B]">
              Deleting your account is permanent. This cannot be undone and
              your writing cannot be recovered.
            </p>
          </div>

          {/* What gets deleted */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-[16px] font-bold text-subtle-black">
              What gets deleted
            </h3>
            <ul className="flex flex-col gap-2 text-[13.5px] sm:text-[14px] text-[#4B5563]">
              {DELETED_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-[#6B7280] leading-tight">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-light-gray/80" />

          {/* Confirm password form */}
          <form
            id="delete-account-form"
            onSubmit={submit}
            className="flex flex-col gap-3.5"
          >
            <div>
              <h3 className="text-[16px] font-bold text-subtle-black">
                Confirm your password
              </h3>
              <p className="text-[13px] text-gray mt-1">
                Enter your password to confirm it is really you.
              </p>
            </div>

            <div className="relative w-full mt-2">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                autoComplete="current-password"
                className="w-full h-[46px] px-1 bg-transparent border-b border-light-gray text-subtle-black text-[14px] sm:text-[15px] outline-none focus:border-subtle-black transition-colors placeholder:text-gray/70"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-1 top-1/2 -translate-y-1/2 text-gray hover:text-subtle-black cursor-pointer p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red text-left text-[12px]">
                {errors.password.message}
              </p>
            )}

            {error && (
              <p className="text-red text-left text-[13px] rounded-lg bg-red/5 p-2.5 border border-red/20">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Action buttons (Delete My Account + Cancel) */}
        <div className="flex flex-col gap-2.5 pt-6 mt-4">
          <button
            type="submit"
            form="delete-account-form"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-[12px] bg-[#DC6B6B] hover:bg-[#C95B5B] text-white font-semibold text-[15px] transition-colors shadow-xs cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && (
              <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>Delete My Account</span>
          </button>

          <button
            type="button"
            onClick={close}
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-[12px] bg-white border border-light-gray hover:bg-light-beige/40 text-[#4B5563] font-semibold text-[15px] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
