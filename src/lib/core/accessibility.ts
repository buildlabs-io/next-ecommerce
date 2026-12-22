/** The accessibility panel's settings: shared by the server panel and the hook that applies them. */

export const FONT_SIZES = [90, 95, 100, 105, 110, 115];

// Each toggle is a class on <html>; the styles are in accessibility.css.
export const A11Y_TOGGLES = [
  { id: "contrast", htmlClass: "high-contrast" },
  { id: "invert", htmlClass: "invert" },
  { id: "grayscale", htmlClass: "grayscale" },
  { id: "underline", htmlClass: "underline-links" },
  { id: "readableFont", htmlClass: "readable-font" },
  { id: "noMotion", htmlClass: "no-motion" },
] as const;
