import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COUNTRIES } from "@/lib/constants/countries";

/** Where the desktop popover sits, in viewport (fixed) coordinates. */
export interface DropdownPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

const DROPDOWN_HEIGHT = 280;
const DROPDOWN_WIDTH = 320;

/**
 * State for the country calling code picker: open/closed, the search query and
 * its matches, and the popover's position next to the trigger (`pickerRef`).
 */
export function useCountryPicker() {
  // Mounted state for portal
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Country calling code picker state & position
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const [dropdownPos, setDropdownPos] = useState<DropdownPosition>({
    left: 0,
    width: DROPDOWN_WIDTH,
    maxHeight: DROPDOWN_HEIGHT,
  });

  const updateDropdownPosition = useCallback(() => {
    if (!pickerRef.current) return;
    const rect = pickerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUpward = spaceBelow < DROPDOWN_HEIGHT && spaceAbove > spaceBelow;
    const width = DROPDOWN_WIDTH;
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16));

    if (openUpward) {
      setDropdownPos({
        bottom: window.innerHeight - rect.top + 6,
        left,
        width,
        maxHeight: Math.min(DROPDOWN_HEIGHT, Math.max(160, spaceAbove)),
      });
    } else {
      setDropdownPos({
        top: rect.bottom + 6,
        left,
        width,
        maxHeight: Math.min(DROPDOWN_HEIGHT, Math.max(160, spaceBelow)),
      });
    }
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setSearchQuery("");
  }, []);

  const toggle = () => {
    if (!open) {
      updateDropdownPosition();
    }
    setOpen((prev) => !prev);
  };

  // Close country picker on click outside, resize, scroll, or Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const handleScrollOrResize = () => {
      updateDropdownPosition();
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [open, close, updateDropdownPosition]);

  // Filtered countries for phone code selector
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return COUNTRIES;
    const q = searchQuery.toLowerCase().trim();
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return {
    mounted,
    open,
    toggle,
    close,
    searchQuery,
    setSearchQuery,
    filteredCountries,
    pickerRef,
    dropdownPos,
  };
}
