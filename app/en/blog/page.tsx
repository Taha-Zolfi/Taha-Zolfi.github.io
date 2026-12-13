import type { Metadata } from "next";

import { JsonLd } from "@/components/blog/JsonLd";
import { PostCard } from "@/components/blog/PostCard";
import { absoluteUrl, blog, site } from "@/lib/blog/config";
import { getAllPosts, getAllTags, toLink } from "@/lib/blog/posts";

const INDEX_PATH = "/en/blog";

export const metadata: Metadata = {
  title: "Journal — Performance, WebGL & React notes",
  description: blog.description,
  alternates: { canonical: INDEX_PATH, languages: { fa: "/blog/", en: "/en/blog/" } },
  openGraph: {
    type: "website",
    url: INDEX_PATH,
    siteName: site.name,
    title: `${blog.title} — ${blog.headline}`,
    description: blog.description,
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: `${blog.title} — ${blog.headline}`,
    description: blog.description,
    creator: site.twitter,
  },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const rest = posts.filter((post) => post.slug !== featured?.slug);

  const totalMinutes = posts.reduce((sum, post) => sum + post.readingMinutes, 0);
  const totalWords = posts.reduce((sum, post) => sum + post.wordCount, 0);

  const blogNode = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": absoluteUrl(`${INDEX_PATH}#blog`),
    url: absoluteUrl(INDEX_PATH),
    name: `${site.name} — ${blog.title}`,
    headline: blog.headline,
    description: blog.description,
    inLanguage: site.language,
    author: { "@id": `${site.url}/#person` },
    publisher: { "@id": `${site.url}/#person` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": absoluteUrl(`/en/blog/${post.slug}#article`),
      headline: post.title,
      description: post.description,
      url: absoluteUrl(`/en/blog/${post.slug}`),
      datePublished: post.date,
      dateModified: post.updated,
      author: { "@id": `${site.url}/#person` },
      keywords: post.tags.join(", "),
      articleSection: post.category,
      wordCount: post.wordCount,
      timeRequired: `PT${post.readingMinutes}M`,
    })),
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/en/") },
      { "@type": "ListItem", position: 2, name: blog.title, item: absoluteUrl(INDEX_PATH) },
    ],
  };

  return (
    <>
      <JsonLd data={[blogNode, breadcrumbs]} />

      <section className="hero">
        <div className="hero__grid" aria-hidden="true" />
        <div className="shell hero__inner">
          <div className="hero__topline">
            <p className="eyebrow">Journal / Engineering notes</p>
            <span>Field notes · {new Date().getFullYear()}</span>
          </div>

          <div className="hero__masthead">
            <div>
              <p className="hero__index">Vol. 01 <i /> {posts.length.toString().padStart(2, "0")} dispatches</p>
              <h1>
                Notes<br />
                <em>from the build.</em>
              </h1>
            </div>
            <div className="hero__manifesto">
              <p>
                Long-form notes on front-end performance, WebGL, React and the engineering behind
                interfaces that stay at 60fps. No listicles. No rehashed docs. Just the work, the
                trade-offs and the measurements behind it.
              </p>
              <a className="text-link" href="#latest-heading">
                Browse the archive <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <dl className="hero__stats">
            <div className="hero__stat">
              <dt>Articles</dt>
              <dd>{String(posts.length).padStart(2, "0")}</dd>
            </div>
            <div className="hero__stat">
              <dt>Total read</dt>
              <dd>{totalMinutes} min</dd>
            </div>
            <div className="hero__stat">
              <dt>Words</dt>
              <dd>{totalWords.toLocaleString("en-US")}</dd>
            </div>
            <div className="hero__stat">
              <dt>Topics</dt>
              <dd>{String(tags.length).padStart(2, "0")}</dd>
            </div>
          </dl>
        </div>
      </section>

      {featured ? (
        <section className="section section--featured" aria-labelledby="featured-heading">
          <div className="shell">
            <div className="section__head">
              <h2 id="featured-heading">Featured dispatch</h2>
              <p className="section__note">Start here</p>
            </div>
            <ul className="cards">
              <li>
                <PostCard post={toLink(featured)} featured index={0} />
              </li>
            </ul>
          </div>
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section className="section section--archive" id="latest-heading" aria-labelledby="latest-heading">
          <div className="shell">
            <div className="section__head">
              <h2 id="latest-heading">The archive</h2>
              <p className="section__note">{rest.length} more dispatch{rest.length === 1 ? "" : "es"}</p>
            </div>
            <ul className="cards cards--archive">
              {rest.map((post, index) => (
                <li key={post.slug}>
                  <PostCard post={toLink(post)} index={index + 1} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {posts.length === 0 ? (
        <section className="section">
          <div className="shell">
            <p className="empty">No posts published yet — the first one is in the oven.</p>
          </div>
        </section>
      ) : null}

      {tags.length > 0 ? (
        <section className="section section--topics" aria-labelledby="topics-heading">
          <div className="shell">
            <div className="section__head">
              <h2 id="topics-heading">Topics covered</h2>
              <p className="section__note">The working index</p>
            </div>
            <ul className="tags">
              {tags.map(({ tag, count }, index) => (
                <li className="tag" key={tag}>
                  <span className="tag__index">{String(index + 1).padStart(2, "0")}</span>
                  <span>{tag}</span>
                  <b>{String(count).padStart(2, "0")}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="section section--subscribe" aria-labelledby="subscribe-heading">
        <div className="shell">
          <div className="band">
            <div className="band__inner">
              <div>
                <p className="eyebrow">Never miss a dispatch</p>
                <h2 id="subscribe-heading">Keep the good stuff<br /><em>in your reader.</em></h2>
                <p>
                  New write-ups land here first. Subscribe over RSS — no tracking, no email
                  harvesting, and you can unsubscribe by deleting a line from your reader.
                </p>
              </div>
              <div className="band__actions">
                <a className="btn btn--solid" href="/feed.xml">
                  Subscribe via RSS <span aria-hidden="true">↗</span>
                </a>
                <a className="btn" href={`mailto:${site.email}?subject=Journal`}>
                  Email me
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
