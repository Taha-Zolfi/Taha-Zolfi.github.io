import localFont from "next/font/local";

import { Space_Grotesk } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

const yekanBakh = localFont({
  src: [
    { path: "./fonts/YekanBakh-Regular.ttf", weight: "400" },
    { path: "./fonts/YekanBakh-Bold.ttf", weight: "700" },
    { path: "./fonts/YekanBakh-Black.ttf", weight: "900" },
  ],
  variable: "--font-yekan",
  display: "swap",
});

export const clashDisplay = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash-display",
  /* variable axis range, not a fixed weight — 200–700 is the whole family */
  weight: "200 700",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const fontVariables = [yekanBakh.variable, clashDisplay.variable, spaceGrotesk.variable].join(" ");
