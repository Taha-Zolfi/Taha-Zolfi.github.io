import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";

/* ============================================================
   TYPEFACES
   ------------------------------------------------------------
   Everything here is self-hosted by next/font: the files are fetched
   at build time and served from /_next/static. That means no request
   to Google or Fontshare from a visitor's browser, no extra DNS
   lookup, and — because next/font emits a metric-matched fallback
   face — no layout shift while the real file arrives.

   Four faces, four jobs. Nothing else in the project gets a fifth.

     Clash Display   hero only — the oversized words in ScrollExperience.
                     Not on Google Fonts; it comes from Fontshare (ITF)
                     and is committed as a variable woff2 in app/fonts/.
     Space Grotesk   every other heading, plus the intro title.
     Inter           body copy, buttons, nav — the default for the page.
     JetBrains Mono  labels, tags, metrics, stats — anything that should
                     read as machine output rather than prose.

   The trade behind the split: Clash Display is a display cut with a
   tall x-height and tight apertures, which is exactly right at 11rem
   and slightly awkward at 13px. Space Grotesk keeps the same
   technical, slightly-geometric voice but holds up at UI sizes, so it
   takes every heading that is not the hero. Inter is the quietest of
   the three and therefore the right default for paragraphs.
   ============================================================ */

export const clashDisplay = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash-display",
  /* variable axis range, not a fixed weight — 200–700 is the whole family */
  weight: "200 700",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/**
 * All four CSS variables in one string, ready for the <html> className.
 * next/font scopes each face to a hashed family name, so these are the
 * only handles anything should ever use.
 */
export const fontVariables = [
  clashDisplay.variable,
  spaceGrotesk.variable,
  inter.variable,
  jetbrainsMono.variable,
].join(" ");
