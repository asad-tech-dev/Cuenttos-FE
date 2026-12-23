import { RefObject, useEffect, useRef } from "react";

/**
 * While `open`, calls `onDismiss` when the user presses the mouse outside
 * `ref` or hits Escape — the behaviour every popover menu in the app shares.
 */
export function useOutsideDismiss(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onDismiss: () => void,
): void {
  // Read through a ref so the listeners only re-bind when `open` changes.
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) dismiss.current();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss.current();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, ref]);
}
