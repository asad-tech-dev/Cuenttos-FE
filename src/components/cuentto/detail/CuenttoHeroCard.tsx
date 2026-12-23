"use client";

import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import ClampedText from "@/components/common/ClampedText";
import { profilePath } from "@/lib/api/profile";
import { uploadUrl } from "@/lib/media";
import { Cuentto } from "@/types/cuentto";
import CuenttoVisibilityTag from "../CuenttoVisibilityTag";

interface CuenttoHeroCardProps {
  cuentto: Cuentto | null;
  /** Featured cuenttos fill the card with the mood color instead. */
  isFeatured: boolean;
}

/** The detail view's title card: title, mood and visibility tags, author. */
export default function CuenttoHeroCard({
  cuentto,
  isFeatured,
}: CuenttoHeroCardProps) {
  return (
    <div
      className="relative overflow-hidden flex flex-col gap-6 justify-between rounded-[24px] bg-gray-5 min-h-[180px] md:min-h-[230px] p-5 sm:p-8 md:p-10"
      style={{
        backgroundColor: isFeatured ? cuentto?.mood.color : "bg-gray-5",
      }}
    >
      <div className="flex flex-col gap-[16px]">
        <ClampedText
          as="h2"
          text={cuentto?.title ?? ""}
          className="text-[24px] leading-[30px] sm:text-[30px] sm:leading-[38px] md:text-[36px] md:leading-[44px] font-normal text-dark-violet"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 font-medium text-[11px] rounded-full w-fit ${
              isFeatured ? "bg-gray-400 text-white" : "text-dark-violet"
            }`}
            style={{
              backgroundColor: !isFeatured ? cuentto?.mood.color : "",
            }}
          >
            {cuentto?.mood.title}
          </span>
          {cuentto && (
            <CuenttoVisibilityTag cuentto={cuentto} />
          )}
        </div>
      </div>
      <Link
        href={cuentto ? profilePath(cuentto.user) : "#"}
        aria-label={cuentto ? `View ${cuentto.user.username}'s profile` : undefined}
        className="group relative z-10 flex items-center gap-4 self-start"
      >
        <div className="w-[40px] h-[40px]">
          <Image
            src={
              cuentto?.user.profilePicture
                ? uploadUrl(cuentto.user.profilePicture)
                : "/default-avatar.png"
            }
            alt="user image"
            width={40}
            height={40}
            className="object-cover rounded-full !w-full !h-full border border-white"
          />
        </div>
        <div>
          <p className="font-medium text-[14px] text-dark-violet group-hover:underline">
            {cuentto?.user.username}
          </p>
          <p className="font-normal text-[14px] text-gray">
            {cuentto?.createdAt
              ? formatDistanceToNow(new Date(cuentto.createdAt), {
                  addSuffix: true,
                })
              : "Unknown time"}
          </p>
        </div>
      </Link>
      {!isFeatured && (
        <div
          className="absolute bottom-0 right-0 w-[140px] h-[76px] md:w-[190px] md:h-[100px] rounded-tl-[50px] md:rounded-tl-[70px]"
          style={{ backgroundColor: cuentto?.mood.color }}
        ></div>
      )}
    </div>
  );
}
