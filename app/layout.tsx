import type { Metadata, Viewport } from "next";

import { JsonLd } from "@/components/blog/JsonLd";
import PixelCat from "@/components/PixelCat";
import { fontVariables } from "./fonts";
import { site } from "@/lib/blog/config";
import "./globals.css";
import "../components/scroll-experience.css";
import "../components/digital-entity.css";
import "../components/featured-projects.css";
import "../components/portfolio-continuation.css";
import "../components/pixel-cat.css";

const personId = `${site.url}/#person`;

/* Site-wide identity graph. Declared once here so every route — the
   scroll experience included — resolves to the same author entity. */
const identity = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: site.name,
    url: site.url,
    email: `mailto:${site.email}`,
    jobTitle: "Full-Stack Developer",
    description: site.description,
    sameAs: [...site.social],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: `${site.name} — Full-Stack Developer`,
    description: site.description,
    inLanguage: site.language,
    publisher: { "@id": personId },
  },
];

export const metadata: Metadata = {
  // Every relative URL in the tree resolves against this, so canonicals,
  // OG tags and the sitemap stay absolute across environments.
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Full-Stack Developer`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} — Full-Stack Developer`,
    description: site.description,
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    site: site.twitter,
    creator: site.twitter,
    title: `${site.name} — Full-Stack Developer`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#010403",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // fontVariables puts --font-clash-display / --font-space-grotesk /
    // --font-inter / --font-jetbrains-mono on <html>. globals.css turns them
    // into --font-hero / --font-display / --font-body / --font-mono, which is
    // what every component actually references.
    <html lang="en" className={fontVariables}>
      <body>
        <JsonLd data={identity} />
        {children}
        <PixelCat />
      </body>
    </html>
  );
}
