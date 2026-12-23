"use client";

import CustomToast from "@/components/toasts/ComingSoonToast";
import { CommentIcon, ShareIcon } from "@/components/icons";
import { isPubliclyShareable, shareCuentto } from "@/lib/shareCuentto";
import { Cuentto } from "@/types/cuentto";
import SaveCuenttoButton from "../SaveCuenttoButton";

interface CuenttoActionsBarProps {
  cuentto: Cuentto | null;
  /** Only signed-in viewers can save. */
  isAuthenticated: boolean;
}

/** Comment count plus save / share actions under a cuentto's body. */
export default function CuenttoActionsBar({
  cuentto,
  isAuthenticated,
}: CuenttoActionsBarProps) {
  return (
    <div className="flex flex-row justify-between items-center mt-2 md:mt-[20px]">
      <div
        className="flex items-center cursor-pointer gap-[15px]"
        onClick={() => CustomToast()}
      >
        <CommentIcon
          width={18}
          height={18}
          color="black"
          className="cursor-pointer"
        />
        <span className="text-black text-[14px] sm:text-[16px] font-medium">
          {cuentto?._count.comments ?? 0} comments
        </span>
      </div>
      <div className="flex flex-row items-center gap-7 sm:gap-[40px]">
        {cuentto && isAuthenticated && (
          <SaveCuenttoButton
            cuenttoId={cuentto.id}
            width={16}
            height={16}
          />
        )}
        {cuentto && isPubliclyShareable(cuentto) && (
          <ShareIcon
            width={16}
            height={20}
            color="black"
            className="cursor-pointer"
            onClick={() => {
              shareCuentto(cuentto);
            }}
          />
        )}
      </div>
    </div>
  );
}
