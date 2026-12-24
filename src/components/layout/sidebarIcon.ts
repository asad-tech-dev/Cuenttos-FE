// The app's own icons are all drawn on one 24x24 grid with one 2px stroke
// (see IconBase), which is the same grid and weight lucide uses — so both
// families render at identical size and boldness from one size + one stroke
// applied here.
export const ICON_SIZE = 20;
export const ICON_STROKE = 2;
// Fixed square around each icon: guarantees the labels share one vertical
// axis and stops the icon being squeezed by a long label.
export const ICON_SLOT = "flex h-5 w-5 shrink-0 items-center justify-center";
