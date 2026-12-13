/**
 * Single source of truth for everything the blog needs to know about the site.
 *
 * `url` is deliberately env-driven: the same build has to produce correct
 * absolute URLs in dev, on preview deploys and in production, because
 * canonicals, OpenGraph URLs and sitemap entries are all absolute. Point
 * NEXT_PUBLIC_SITE_URL at the real domain before shipping.
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tahazolfi.dev").replace(/\/+$/, ""),
  name: "Taha Zolfi",
  legalName: "Taha Zolfi",
  tagline: "Full-stack developer building fast, scalable digital products.",
  description:
    "Taha Zolfi is a full-stack developer building fast, scalable web products — React, Next.js, TypeScript, WebGL and the performance work that keeps them at 60fps.",
  locale: "en_US",
  /* Used for hreflang + OpenGraph locale; single-language site today. */
  language: "en",
  email: "hello@tahazolfi.dev",
  twitter: "@tahazolfi",
  social: [
    "https://github.com/tahazolfi",
    "https://x.com/tahazolfi",
    "https://www.linkedin.com/in/tahazolfi",
  ],
} as const;

export const author = {
  name: "Taha Zolfi",
  url: `${site.url}/about`,
  jobTitle: "Full-Stack Developer",
  description:
    "Full-stack developer specialising in React, Next.js and real-time WebGL interfaces, with a focus on runtime performance and Core Web Vitals.",
  image: `${site.url}/opengraph-image`,
} as const;

export const blog = {
  /** Shown in <title> templates and the Blog JSON-LD node. */
  title: "Journal",
  headline: "Notes from the build",
  description:
    "Deep, practical write-ups on front-end performance, WebGL, React and the engineering behind fast interfaces — by Taha Zolfi.",
  /** Posts per page once pagination lands; the index is unpaginated for now. */
  pageSize: 12,
} as const;

/** Absolute URL helper — every canonical / OG / sitemap URL goes through this. */
export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
