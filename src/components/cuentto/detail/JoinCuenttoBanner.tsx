"use client";

import Link from "next/link";
import { OpenInAppButton } from "@/components/buttons/OpenInAppButton";
import { Cuentto } from "@/types/cuentto";

interface JoinCuenttoBannerProps {
  cuentto: Cuentto;
}

/** Sign-up prompt shown to guests below a cuentto, with an open-in-app link. */
export default function JoinCuenttoBanner({ cuentto }: JoinCuenttoBannerProps) {
  return (
    <div className="mt-4 md:mt-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[20px] bg-light-violet px-6 py-6 sm:py-5">
      <div className="flex flex-col gap-1">
        <p className="text-[16px] sm:text-[18px] font-semibold text-dark-violet">
          Join Cuentto
        </p>
        <p className="text-[13px] sm:text-[14px] font-normal text-dark-violet/70">
          Free your mind. Read, write and share more cuenttos.
        </p>
      </div>
      <div className="flex flex-row gap-3 shrink-0">
        {cuentto.slug && (
          <OpenInAppButton
            target={{
              kind: "cuentto",
              username: cuentto.user.username,
              slug: cuentto.slug,
            }}
            className="flex items-center justify-center h-[40px] px-5 rounded-[100px] bg-violet text-white text-[14px] font-medium cursor-pointer whitespace-nowrap"
          />
        )}
        <Link
          href={`/login?redirect=${encodeURIComponent(window.location.pathname)}`}
          className="flex items-center justify-center h-[40px] px-5 rounded-[100px] border border-violet text-violet text-[14px] font-medium cursor-pointer whitespace-nowrap"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
