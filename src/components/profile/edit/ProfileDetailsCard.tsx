import { User } from "lucide-react";

interface ProfileDetailsCardProps {
  profileName: string;
  onProfileNameChange: (value: string) => void;
  bio: string;
  onBioChange: (value: string) => void;
}

/** Card 2 of Edit Profile: Profile Details (Name & Bio). */
export default function ProfileDetailsCard({
  profileName,
  onProfileNameChange,
  bio,
  onBioChange,
}: ProfileDetailsCardProps) {
  return (
    <div className="rounded-[20px] sm:rounded-[24px] border border-light-gray/80 bg-white p-5 sm:p-7 shadow-[0_2px_16px_rgba(0,0,0,0.02)] flex flex-col gap-4">
      <div className="flex items-center gap-2 pb-1 border-b border-light-gray/50">
        <User size={17} className="text-violet shrink-0" />
        <h3 className="text-[15px] sm:text-[16px] font-bold text-subtle-black">
          Profile Details
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 pt-1">
        {/* Display Name Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-name" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
            Display Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={profileName}
            onChange={(e) => onProfileNameChange(e.target.value)}
            placeholder="Enter your name"
            className="w-full h-[46px] px-3.5 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all placeholder:text-gray/50"
          />
        </div>

        {/* Bio Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="bio-input" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
              Bio
            </label>
            <span className="text-[11px] text-gray">
              {bio.length}/500
            </span>
          </div>
          <textarea
            id="bio-input"
            value={bio}
            onChange={(e) => onBioChange(e.target.value)}
            placeholder="Tell others a little about yourself, your writing style, or interests..."
            rows={3}
            maxLength={500}
            className="w-full p-3.5 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all leading-relaxed placeholder:text-gray/50 resize-none"
          />
        </div>
      </div>
    </div>
  );
}
