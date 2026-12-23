import { Calendar, ChevronDown, Globe, Lock, Mail, MapPin, Sparkles } from "lucide-react";
import { COUNTRIES, Country } from "@/lib/constants/countries";
import PhoneNumberField from "./PhoneNumberField";

const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"];

interface PersonalSettingsCardProps {
  email: string;
  gender: string;
  onGenderChange: (value: string) => void;
  selectedCountryCode: Country;
  onCountryCodeChange: (country: Country) => void;
  phoneNumber: string;
  onPhoneNumberChange: (value: string) => void;
  country: string;
  onCountryChange: (value: string) => void;
  stateName: string;
  onStateNameChange: (value: string) => void;
  birthDate: string;
  onBirthDateChange: (value: string) => void;
}

/** Card 3 of Edit Profile: Personal Settings (Email, Gender, Phone, Country, State, Birth Date). */
export default function PersonalSettingsCard({
  email,
  gender,
  onGenderChange,
  selectedCountryCode,
  onCountryCodeChange,
  phoneNumber,
  onPhoneNumberChange,
  country,
  onCountryChange,
  stateName,
  onStateNameChange,
  birthDate,
  onBirthDateChange,
}: PersonalSettingsCardProps) {
  return (
    <div className="rounded-[20px] sm:rounded-[24px] border border-light-gray/80 bg-white p-5 sm:p-7 shadow-[0_2px_16px_rgba(0,0,0,0.02)] flex flex-col gap-4">
      <div className="flex items-center justify-between pb-1 border-b border-light-gray/50">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-violet shrink-0" />
          <h3 className="text-[15px] sm:text-[16px] font-bold text-subtle-black">
            Personal Settings
          </h3>
        </div>
        <span className="text-[11px] text-gray hidden sm:inline">
          Private information
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-1">
        {/* Email Field (Disabled / Read-only) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] sm:text-[13px] font-semibold text-subtle-black flex items-center justify-between">
            <span>Email Address</span>
            <span className="text-[11px] text-gray font-normal flex items-center gap-1">
              <Lock size={11} /> Read only
            </span>
          </label>
          <div className="relative flex items-center">
            <Mail size={16} className="absolute left-3.5 text-gray pointer-events-none" />
            <input
              type="email"
              value={email}
              disabled
              readOnly
              className="w-full h-[46px] pl-10 pr-3.5 rounded-[12px] border border-light-gray/80 bg-gray-6/60 text-[14px] text-gray cursor-not-allowed outline-none select-none"
            />
          </div>
        </div>

        {/* Gender Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="gender-select" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
            Gender
          </label>
          <div className="relative flex items-center">
            <select
              id="gender-select"
              value={gender}
              onChange={(e) => onGenderChange(e.target.value)}
              className="w-full h-[46px] px-3.5 pr-9 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all appearance-none cursor-pointer"
            >
              <option value="" disabled className="text-gray">
                Select your Gender
              </option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown size={17} className="absolute right-3.5 text-gray pointer-events-none" />
          </div>
        </div>

        <PhoneNumberField
          selectedCountry={selectedCountryCode}
          onSelectCountry={onCountryCodeChange}
          phoneNumber={phoneNumber}
          onPhoneNumberChange={onPhoneNumberChange}
        />

        {/* Country Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="country-select" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
            Country
          </label>
          <div className="relative flex items-center">
            <Globe size={16} className="absolute left-3.5 text-gray pointer-events-none" />
            <select
              id="country-select"
              value={country}
              onChange={(e) => onCountryChange(e.target.value)}
              className="w-full h-[46px] pl-10 pr-9 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all appearance-none cursor-pointer"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={`${c.name} (${c.code})`}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
            <ChevronDown size={17} className="absolute right-3.5 text-gray pointer-events-none" />
          </div>
        </div>

        {/* State / Province Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="state-input" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
            State / Province
          </label>
          <div className="relative flex items-center">
            <MapPin size={16} className="absolute left-3.5 text-gray pointer-events-none" />
            <input
              id="state-input"
              type="text"
              value={stateName}
              onChange={(e) => onStateNameChange(e.target.value)}
              placeholder="e.g. Texas"
              className="w-full h-[46px] pl-10 pr-3.5 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all placeholder:text-gray/50"
            />
          </div>
        </div>

        {/* Birth Date Field */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="birthdate-input" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
            Birth Date
          </label>
          <div className="relative flex items-center">
            <Calendar size={16} className="absolute left-3.5 text-gray pointer-events-none" />
            <input
              id="birthdate-input"
              type="date"
              value={birthDate}
              onChange={(e) => onBirthDateChange(e.target.value)}
              className="w-full h-[46px] pl-10 pr-3.5 rounded-[12px] border border-light-gray bg-white text-[14px] text-subtle-black outline-none focus:border-violet focus:ring-3 focus:ring-violet/10 transition-all cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
