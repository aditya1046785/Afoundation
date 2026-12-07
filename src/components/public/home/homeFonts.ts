import localFont from "next/font/local";

// Latin subsets of the existing Google Fonts, served locally. Missing glyphs
// (including Devanagari and the rupee sign) use the system fallback instead of
// downloading a large extended subset on every first visit.
export const homeManrope = localFont({
  src: "../../../app/fonts/manrope-latin.woff2",
  weight: "200 800",
  display: "optional",
  variable: "--font-home-body",
  fallback: ["Arial", "sans-serif"],
});
export const homeGaramond = localFont({
  src: "../../../app/fonts/eb-garamond-latin.woff2",
  weight: "400 800",
  display: "optional",
  variable: "--font-home-heading",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});
