import { X } from "lucide-react";
import { Country } from "@/lib/constants/countries";
import { DropdownPosition } from "../hooks/useCountryPicker";
import CountryPickerContent from "./CountryPickerContent";

interface CountryPickerOverlayProps {
  dropdownPos: DropdownPosition;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  countries: Country[];
  selectedCode: string;
  onSelect: (country: Country) => void;
  onClose: () => void;
}

/**
 * The open country calling code picker: a bottom sheet on mobile and a popover
 * anchored to the phone field from `sm` up, over a click-to-close backdrop.
 */
export default function CountryPickerOverlay({
  dropdownPos,
  searchQuery,
  onSearchChange,
  countries,
  selectedCode,
  onSelect,
  onClose,
}: CountryPickerOverlayProps) {
  const contentProps = {
    searchQuery,
    onSearchChange,
    countries,
    selectedCode,
    onSelect,
  };

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/25 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none transition-opacity"
        onClick={onClose}
      />

      {/* Mobile View: Bottom Sheet (< sm) */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-[10000] max-h-[75vh] bg-white rounded-t-[24px] shadow-[0_-10px_40px_rgba(0,0,0,0.2)] flex flex-col p-4 animate-in slide-in-from-bottom duration-200">
        <div className="w-12 h-1.5 bg-light-gray rounded-full mx-auto mb-3 shrink-0" />

        <div className="flex items-center justify-between pb-2 mb-2 border-b border-light-gray/60 shrink-0">
          <h3 className="text-[16px] font-bold text-subtle-black">
            Select Country Calling Code
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray hover:text-subtle-black rounded-full hover:bg-light-gray/30 cursor-pointer"
            aria-label="Close country selector"
          >
            <X size={18} />
          </button>
        </div>

        <CountryPickerContent variant="sheet" {...contentProps} />
      </div>

      {/* Tablet & Desktop View: Anchored Fixed Popover (>= sm) */}
      <div
        style={{
          position: "fixed",
          top: dropdownPos.top,
          bottom: dropdownPos.bottom,
          left: dropdownPos.left,
          width: dropdownPos.width,
          maxHeight: dropdownPos.maxHeight,
        }}
        className="hidden sm:flex z-[10000] bg-white rounded-[16px] border border-light-gray shadow-[0_16px_40px_rgba(0,0,0,0.14)] flex-col p-2 animate-in fade-in zoom-in-95 duration-150 overflow-hidden"
      >
        <CountryPickerContent variant="popover" {...contentProps} />
      </div>
    </div>
  );
}
