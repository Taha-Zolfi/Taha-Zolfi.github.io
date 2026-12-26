import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/blog/config";
import { studies } from "@/lib/work";
import { getAllPosts } from "@/lib/blog/posts";

/**
 * Sitemap. Home and the journal index are hand-written because they are
 * not backed by content files; every published post is appended with its
 * own lastmod so crawlers can tell what actually changed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries = ["", "/en"].flatMap(prefix => {
    const posts = getAllPosts(prefix === "");
    const lastModified = posts.map(post => post.updated).sort().at(-1);
    return [
      { url: absoluteUrl(prefix + "/"), priority: 1 },
      { url: absoluteUrl(prefix + "/blog/"), lastModified, priority: 0.9 },
      ...posts.map(post => ({
        url: absoluteUrl(`${prefix}/blog/${post.slug}/`),
        lastModified: post.updated,
        priority: post.featured ? 0.9 : 0.8,
      })),
    ];
  });
  return [
    ...entries,
    { url: absoluteUrl("/work/") },
    ...studies.map(({ slug }) => ({ url: absoluteUrl(`/work/${slug}/`) })),
  ];
}
export const dynamic = "force-static";
