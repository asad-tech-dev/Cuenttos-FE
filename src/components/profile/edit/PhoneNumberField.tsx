"use client";

import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { Country } from "@/lib/constants/countries";
import { useCountryPicker } from "../hooks/useCountryPicker";
import CountryPickerOverlay from "./CountryPickerOverlay";

interface PhoneNumberFieldProps {
  selectedCountry: Country;
  onSelectCountry: (country: Country) => void;
  phoneNumber: string;
  onPhoneNumberChange: (value: string) => void;
}

/** Phone Number Field with ALL Country Calling Codes. */
export default function PhoneNumberField({
  selectedCountry,
  onSelectCountry,
  phoneNumber,
  onPhoneNumberChange,
}: PhoneNumberFieldProps) {
  const picker = useCountryPicker();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone-input" className="text-[12px] sm:text-[13px] font-semibold text-subtle-black">
          Phone Number
        </label>
        <div className="relative flex items-center rounded-[12px] border border-light-gray bg-white focus-within:border-violet focus-within:ring-3 focus-within:ring-violet/10 transition-all" ref={picker.pickerRef}>
          {/* Country Code Trigger Button */}
          <button
            type="button"
            onClick={picker.toggle}
            aria-label="Select country calling code"
            className="flex items-center gap-1.5 px-3 h-[44px] bg-light-beige/40 hover:bg-light-beige/80 border-r border-light-gray rounded-l-[11px] text-[13px] font-medium text-subtle-black cursor-pointer transition-colors shrink-0"
          >
            <span className="text-[16px]">{selectedCountry.flag}</span>
            <span>{selectedCountry.dialCode}</span>
            <ChevronDown size={14} className="text-gray" />
          </button>

          {/* Local Phone Input */}
          <input
            id="phone-input"
            type="tel"
            value={phoneNumber}
            onChange={(e) => onPhoneNumberChange(e.target.value)}
            placeholder="Enter your phone number"
            className="flex-1 min-w-0 h-[44px] px-3 text-[14px] text-subtle-black outline-none bg-transparent placeholder:text-gray/50"
          />
        </div>
      </div>

      {/* Country Picker Portal: Rendered in document.body to prevent parent clipping and page scrollbar */}
      {picker.mounted &&
        picker.open &&
        createPortal(
          <CountryPickerOverlay
            dropdownPos={picker.dropdownPos}
            searchQuery={picker.searchQuery}
            onSearchChange={picker.setSearchQuery}
            countries={picker.filteredCountries}
            selectedCode={selectedCountry.code}
            onSelect={(c) => {
              onSelectCountry(c);
              picker.close();
            }}
            onClose={picker.close}
          />,
          document.body
        )}
    </>
  );
}
