import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { renderMarkdown, slugify } from "./markdown";
import type { FaqItem, Post, PostLink } from "./types";

/* ============================================================
   THE POST STORE
   ------------------------------------------------------------
   Posts are markdown files in /content/blog with YAML frontmatter.
   They are read from disk at build time and the result is memoised,
   so a page that needs the list twice (index + sitemap + feed)
   still only touches the filesystem once per build.
   ============================================================ */

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");

/** Deterministic cover art so every post has a visual identity with zero assets. */
const COVERS = [
  { from: "#0b2f1c", to: "#010403", glyph: "01" },
  { from: "#0a2733", to: "#010403", glyph: "02" },
  { from: "#2a2410", to: "#010403", glyph: "03" },
  { from: "#2b1230", to: "#010403", glyph: "04" },
  { from: "#122c1f", to: "#010403", glyph: "05" },
];

function coverFor(slug: string) {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  return COVERS[hash % COVERS.length];
}

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.trim()) return value.split(",").map((s) => s.trim());
  return [];
}

function asFaq(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({ question: String(item.q ?? ""), answer: String(item.a ?? "") }))
    .filter((item) => item.question && item.answer);
}

function toIso(value: unknown, fallback: string): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

function buildPost(fileName: string, directory: string): Post {
  const raw = fs.readFileSync(path.join(directory, fileName), "utf8");
  const { data, content } = matter(raw);

  const slug = String(data.slug ?? fileName.replace(/\.mdx?$/, ""));
  const { html, toc, wordCount } = renderMarkdown(content);

  const description = String(data.description ?? data.excerpt ?? "").trim();
  const excerpt = String(data.excerpt ?? description).trim();

  if (process.env.NODE_ENV !== "production" && description.length > 165) {
    console.warn(`[blog] "${slug}" description is ${description.length} chars — trim to ~155.`);
  }

  const date = toIso(data.date, new Date().toISOString());
  const updated = toIso(data.updated, date);

  return {
    slug,
    title: String(data.title ?? slug),
    description,
    excerpt,
    category: String(data.category ?? "Engineering"),
    tags: asArray(data.tags),
    date,
    updated,
    readingMinutes: Math.max(1, Math.round(wordCount / 220)),
    wordCount,
    featured: data.featured === true,
    draft: data.draft === true,
    cover: coverFor(slug),
    html,
    toc,
    faq: asFaq(data.faq),
  };
}

const cache = new Map<string, Post[]>();

function load(fa = false): Post[] {
  const directory = fa ? path.join(CONTENT_DIR, "fa") : CONTENT_DIR;
  const cached = cache.get(directory);
  if (cached) return cached;
  if (!fs.existsSync(directory)) return [];

  const posts = fs
    .readdirSync(directory)
    .filter((file) => /\.mdx?$/.test(file))
    .map(file => buildPost(file, directory))
    .filter((post) => (process.env.NODE_ENV === "production" ? !post.draft : true))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  cache.set(directory, posts);
  return posts;
}

/** All published posts, newest first. */
export function getAllPosts(fa = false): Post[] {
  return load(fa);
}

/** Slugs for generateStaticParams — never returns drafts in production. */
export function getPostSlugs(): string[] {
  return load().map((post) => post.slug);
}

export function getPost(slug: string, fa = false): Post | undefined {
  return load(fa).find((post) => post.slug === slug);
}

/** Slim shape for cards — keeps the index payload small. */
export function toLink(post: Post): PostLink {
  const { slug, title, excerpt, date, readingMinutes, category, cover } = post;
  return { slug, title, excerpt, date, readingMinutes, category, cover };
}

/** Neighbouring posts, used for the "read next" internal-link block. */
export function getAdjacentPosts(slug: string): { prev?: PostLink; next?: PostLink } {
  const posts = load();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? toLink(posts[index - 1]) : undefined,
    next: index < posts.length - 1 ? toLink(posts[index + 1]) : undefined,
  };
}

/** Every distinct tag, most used first — feeds the tag rail on the index. */
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of load()) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export { slugify };
