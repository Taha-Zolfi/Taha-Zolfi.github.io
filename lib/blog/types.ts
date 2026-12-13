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
  cover: { src: string; small: string; alt: string };
};

export type Post = PostMeta & {
  html: string;
  toc: TocItem[];
  faq: FaqItem[];
};

export type PostLink = Pick<PostMeta, "slug" | "title" | "excerpt" | "date" | "readingMinutes" | "category" | "tags" | "cover">;
