import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/blog/config";
import { getAllPosts } from "@/lib/blog/posts";

/**
 * Sitemap. Home and the journal index are hand-written because they are
 * not backed by content files; every published post is appended with its
 * own lastmod so crawlers can tell what actually changed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const latest = posts[0]?.updated ?? new Date().toISOString();

  return [
    {
      url: absoluteUrl("/"),
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updated,
      changeFrequency: "monthly" as const,
      priority: post.featured ? 0.9 : 0.8,
    })),
  ];
}
export const dynamic = "force-static";
