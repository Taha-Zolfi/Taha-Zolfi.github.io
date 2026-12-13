import { blog, absoluteUrl, site } from "@/lib/blog/config";
import { getAllPosts } from "@/lib/blog/posts";

/**
 * RSS 2.0 feeds at /feed.xml and /fa-feed.xml.
 *
 * Static: generated at build time, served as a plain file. Feeds are
 * still how a lot of aggregators and newsletter tools discover new
 * posts, and it costs nothing to keep one correct.
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function feed(fa: boolean): Response {
  const path = fa ? "/blog/" : "/en/blog/";
  const posts = getAllPosts(fa);
  const lastBuild = posts.map(post => post.updated).sort().at(-1) ?? new Date().toISOString();

  const items = posts
    .map((post) => {
      const url = absoluteUrl(`${path}${post.slug}/`);
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(fa ? "یادداشت‌های طاها زلفی" : `${site.name} — ${blog.title}`)}</title>
    <link>${absoluteUrl(path)}</link>
    <description>${escapeXml(fa ? "نوشته‌های طاها زلفی دربارهٔ توسعهٔ وب" : blog.description)}</description>
    <language>${fa ? "fa" : "en"}</language>
    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>
    <managingEditor>${site.email} (${escapeXml(site.name)})</managingEditor>
    <atom:link href="${absoluteUrl(fa ? "/fa-feed.xml" : "/feed.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
