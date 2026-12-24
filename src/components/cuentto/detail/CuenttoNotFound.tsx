"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";

interface CuenttoNotFoundProps {
  /** Signed-in viewers go back to /share; guests to the landing page. */
  isAuthenticated: boolean;
}

/** Full-page "Cuentto Not Found" state for a missing or malformed cuentto. */
export default function CuenttoNotFound({ isAuthenticated }: CuenttoNotFoundProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center w-full min-h-[calc(100vh-110px)] px-6 py-16">
      <div className="flex flex-col items-center gap-6 max-w-[440px]">
        <div className="flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-light-violet">
          <FileQuestion className="text-violet w-9 h-9 sm:w-11 sm:h-11" />
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="text-[26px] sm:text-[32px] leading-tight font-semibold text-dark-violet">
            Cuentto Not Found
          </h1>
          <p className="text-[15px] sm:text-[16px] leading-[24px] text-gray">
            The Cuentto you are looking for does not exist or may have been
            removed.
          </p>
        </div>
        <Link
          href={isAuthenticated ? "/share" : "/"}
          className="flex items-center justify-center h-[44px] px-6 rounded-[100px] bg-violet text-white text-[14px] font-medium cursor-pointer whitespace-nowrap"
        >
          Go to Cuenttos
        </Link>
      </div>
    </div>
  );
}
