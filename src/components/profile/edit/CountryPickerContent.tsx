import { Check, Search } from "lucide-react";
import { Country } from "@/lib/constants/countries";

/** `sheet` is the mobile bottom sheet, `popover` the tablet/desktop dropdown. */
export type CountryPickerVariant = "sheet" | "popover";

const VARIANT_STYLES = {
  sheet: {
    searchIcon: "absolute left-3 top-1/2 -translate-y-1/2 text-gray",
    searchInput:
      "w-full h-[40px] pl-9 pr-3 text-[14px] bg-light-beige/50 rounded-[10px] border border-light-gray outline-none focus:border-violet focus:ring-2 focus:ring-violet/10",
    list: "flex flex-col overflow-y-auto flex-1 divide-y divide-light-gray/30 -mx-1 px-1",
    empty: "text-[13px] text-gray text-center py-6",
    option:
      "flex items-center justify-between px-3 py-2.5 text-[14px] text-left hover:bg-light-beige/80 transition-colors rounded-[8px] cursor-pointer",
    name: "flex items-center gap-2.5 truncate",
    flag: "text-[18px]",
    meta: "flex items-center gap-1.5 shrink-0 ml-2",
    dialCode: "text-gray text-[13px]",
    checkSize: 16,
  },
  popover: {
    searchIcon: "absolute left-2.5 top-1/2 -translate-y-1/2 text-gray",
    searchInput:
      "w-full h-[36px] pl-8 pr-3 text-[13px] bg-light-beige/40 rounded-[8px] border border-light-gray outline-none focus:border-violet",
    list: "flex flex-col overflow-y-auto flex-1 divide-y divide-light-gray/30",
    empty: "text-[12px] text-gray text-center py-4",
    option:
      "flex items-center justify-between px-2.5 py-2 text-[13px] text-left hover:bg-light-beige/70 transition-colors rounded-[8px] cursor-pointer",
    name: "flex items-center gap-2 truncate",
    flag: "text-[16px]",
    meta: "flex items-center gap-1 shrink-0 ml-2",
    dialCode: "text-gray text-[12px]",
    checkSize: 14,
  },
} as const;

interface CountryPickerContentProps {
  variant: CountryPickerVariant;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  countries: Country[];
  selectedCode: string;
  onSelect: (country: Country) => void;
}

/** Search box plus the list of matching countries, sized for `variant`. */
export default function CountryPickerContent({
  variant,
  searchQuery,
  onSearchChange,
  countries,
  selectedCode,
  onSelect,
}: CountryPickerContentProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <>
      <div className="relative mb-2 shrink-0">
        <Search size={14} className={styles.searchIcon} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search country or code..."
          className={styles.searchInput}
          autoFocus
        />
      </div>

      <div className={styles.list}>
        {countries.length === 0 ? (
          <p className={styles.empty}>
            No country found
          </p>
        ) : (
          countries.map((c) => {
            const isSelected = c.code === selectedCode;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => onSelect(c)}
                className={`${styles.option} ${
                  isSelected ? "bg-violet/5 font-semibold text-violet" : "text-subtle-black"
                }`}
              >
                <div className={styles.name}>
                  <span className={styles.flag}>{c.flag}</span>
                  <span className="truncate">{c.name}</span>
                </div>
                <div className={styles.meta}>
                  <span className={styles.dialCode}>{c.dialCode}</span>
                  {isSelected && <Check size={styles.checkSize} className="text-violet" />}
                </div>
              </button>
            );
          })
        )}
      </div>
    </>
  );
}
