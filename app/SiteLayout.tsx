import type { Metadata, Viewport } from "next";

import { JsonLd } from "@/components/blog/JsonLd";
import { fontVariables } from "./fonts";
import { site } from "@/lib/blog/config";
import "./globals.css";
import "../components/scroll-experience.css";
import "../components/digital-entity.css";
import "../components/featured-projects.css";
import "../components/portfolio-continuation.css";
import "../components/pixel-cat.css";
import "../components/blog/journal.css";

const personId = `${site.url}/#person`;

/* Site-wide identity graph. Declared once here so every route — the
   scroll experience included — resolves to the same author entity. */
const identity = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: site.name,
    alternateName: "طاها زلفی",
    knowsAbout: ["React", "Next.js", "TypeScript", "PostgreSQL", "Technical SEO", "طراحی رابط کاربری"],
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
    inLanguage: ["fa", "en"],
    publisher: { "@id": personId },
  },
];

export function metadataFor(fa: boolean): Metadata {
  const title = fa ? "طاها زلفی | برنامه‌نویس فول‌استک و توسعه‌دهنده وب" : `${site.name} — Full-Stack Developer`;
  const description = fa ? "نمونه‌کارهای طاها زلفی در طراحی و توسعهٔ وب با React و Next.js، از فروشگاه اینترنتی تا سامانهٔ سفارش‌گیری کافه. تجربهٔ کاری، یادداشت‌های فنی و راه‌های ارتباط." : site.description;
  const url = fa ? "/" : "/en/";
  return {
    // Every relative URL in the tree resolves against this, so canonicals,
    // OG tags and the sitemap stay absolute across environments.
    metadataBase: new URL(site.url),
    title: {
      default: title,
      template: fa ? "%s | طاها زلفی" : `%s | ${site.name}`,
    },
    description,
    applicationName: site.name,
    authors: [{ name: fa ? "طاها زلفی" : site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    alternates: { canonical: url, languages: { fa: "/", en: "/en/" } },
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
      url,
      siteName: site.name,
      title,
      description,
      locale: fa ? "fa_IR" : site.locale,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      site: site.twitter,
      creator: site.twitter,
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#010403",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function SiteLayout({ children, fa }: { children: React.ReactNode; fa: boolean }) {
  return (
    <html lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"} className={fontVariables}>
      <body>
        <JsonLd data={identity} />
        {children}
      </body>
    </html>
  );
}
