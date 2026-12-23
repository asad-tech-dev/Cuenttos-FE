"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";

interface AvatarIdentityCardProps {
  avatarUrl: string;
  displayName: string;
  personaLabel: string;
  username?: string;
  /** Whether a newly picked photo is being previewed (shows "Remove"). */
  hasPreview: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onImageError: () => void;
}

/**
 * Card 1 of Edit Profile: avatar with a camera overlay, persona pill, name,
 * handle and the Change Photo / Remove buttons.
 */
export default function AvatarIdentityCard({
  avatarUrl,
  displayName,
  personaLabel,
  username,
  hasPreview,
  onFileChange,
  onRemovePhoto,
  onImageError,
}: AvatarIdentityCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className="relative w-full overflow-hidden rounded-[20px] sm:rounded-[24px] border border-light-gray/80 bg-gradient-to-r from-[#FFF8F3] via-white to-white p-5 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
      {/* Peach decorative curved shape behind avatar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 sm:-left-6 top-0 bottom-0 w-[110px] sm:w-[150px] bg-[#FFD5BF] rounded-r-[110px] opacity-90 z-0"
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
        {/* Avatar with Camera Overlay */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            onClick={openFilePicker}
            className="relative w-[96px] h-[96px] sm:w-[104px] sm:h-[104px] rounded-full border-4 border-white shadow-[0_6px_20px_rgba(0,0,0,0.12)] overflow-hidden bg-white cursor-pointer group shrink-0 transition-transform duration-200 hover:scale-[1.02]"
          >
            <Image
              src={avatarUrl}
              alt={displayName}
              fill
              sizes="104px"
              priority
              className="object-cover"
              onError={onImageError}
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-medium">
              <Camera size={20} className="mb-0.5" />
              <span>Change</span>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            accept="image/*"
            className="hidden"
          />

          {/* Persona Pill */}
          <span className="inline-flex items-center justify-center rounded-full bg-[#806A60] px-3 py-0.5 text-[11px] font-medium text-white shadow-xs">
            {personaLabel}
          </span>
        </div>

        {/* Name, Handle & Change Picture button */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1 min-w-0 pt-0.5 sm:pt-1">
          <h2 className="text-[20px] sm:text-[24px] font-bold text-subtle-black leading-tight break-words">
            {displayName}
          </h2>
          {username && (
            <p className="text-[13px] sm:text-[14px] font-medium text-gray mt-0.5">
              @{username}
            </p>
          )}

          <div className="mt-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={openFilePicker}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet/30 bg-violet/5 px-4 py-1.5 text-[12px] sm:text-[13px] font-semibold text-violet hover:bg-violet hover:text-white transition-all shadow-xs cursor-pointer"
            >
              <Camera size={14} />
              <span>Change Photo</span>
            </button>
            {hasPreview && (
              <button
                type="button"
                onClick={onRemovePhoto}
                className="text-[12px] text-gray hover:text-red transition-colors cursor-pointer px-2"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
