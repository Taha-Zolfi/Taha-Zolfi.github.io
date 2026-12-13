export type FaqItem = {
  question: string;
  answer: string;
};

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type PostMeta = {
  slug: string;
  title: string;
  /** Meta description — must stay under ~155 characters. */
  description: string;
  /** Standfirst shown under the H1. Falls back to description. */
  excerpt: string;
  category: string;
  tags: string[];
  /** ISO 8601, used verbatim for datePublished / <time datetime>. */
  date: string;
  /** ISO 8601. Falls back to `date` when the post has never been revised. */
  updated: string;
  readingMinutes: number;
  wordCount: number;
  featured: boolean;
  draft: boolean;
  /** Short, shareable one-liner used by the OG image and the RSS feed. */
  cover: { from: string; to: string; glyph: string };
};

export type Post = PostMeta & {
  /** Sanitised-by-construction HTML produced at build time from markdown. */
  html: string;
  toc: TocItem[];
  faq: FaqItem[];
};

export type PostLink = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingMinutes: number;
  category: string;
  cover: { from: string; to: string; glyph: string };
};
