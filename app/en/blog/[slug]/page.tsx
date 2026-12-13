import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeEnhancer } from "@/components/blog/CodeEnhancer";
import { CoverArt } from "@/components/blog/CoverArt";
import { JsonLd } from "@/components/blog/JsonLd";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ShareRow } from "@/components/blog/ShareRow";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { absoluteUrl, blog, site } from "@/lib/blog/config";
import { formatDate, formatDateLong, isoDate } from "@/lib/blog/format";
import { getAdjacentPosts, getPost, getPostSlugs } from "@/lib/blog/posts";

type Params = { slug: string };

/** Every published post is pre-rendered at build time. */
export function generateStaticParams(): Params[] {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Not found" };

  const url = `/en/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    category: post.category,
    alternates: { canonical: url, languages: { fa: `/blog/${slug}/`, en: url } },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      title: post.title,
      description: post.description,
      locale: site.locale,
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [site.url],
      section: post.category,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      creator: site.twitter,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(post.slug);
  const url = absoluteUrl(`/en/blog/${post.slug}`);
  const personId = `${site.url}/#person`;
  const articleId = `${url}#article`;

  const articleNode = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": articleId,
    isPartOf: { "@id": absoluteUrl("/en/blog#blog") },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    name: post.title,
    description: post.description,
    abstract: post.excerpt,
    url,
    datePublished: post.date,
    dateModified: post.updated,
    wordCount: post.wordCount,
    timeRequired: `PT${post.readingMinutes}M`,
    articleSection: post.category,
    keywords: [...post.tags, post.category].join(", "),
    inLanguage: site.language,
    author: { "@id": personId },
    publisher: { "@id": personId },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(`/en/blog/${post.slug}/opengraph-image`),
      width: 1200,
      height: 630,
    },
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/en/") },
      { "@type": "ListItem", position: 2, name: blog.title, item: absoluteUrl("/en/blog") },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  const faqNode =
    post.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          mainEntity: post.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }
      : null;

  const graph = faqNode ? [articleNode, breadcrumbs, faqNode] : [articleNode, breadcrumbs];

  return (
    <>
      <ReadingProgress />
      <JsonLd data={graph} />
      <CodeEnhancer />

      <nav className="shell crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/en/">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/en/blog">{blog.title}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{post.title}</li>
        </ol>
      </nav>

      <article className="shell article">
        <header className="article__head">
          <p className="eyebrow">{post.category}</p>
          <h1 className="article__title">{post.title}</h1>
          <p className="article__standfirst">{post.excerpt}</p>

          <div className="byline">
            <div className="byline__author">
              <span className="avatar" aria-hidden="true">
                TZ
              </span>
              <span>
                <span className="byline__name">{site.name}</span>
                <span className="byline__role">Full-stack developer</span>
              </span>
            </div>
            <dl className="byline__facts">
              <div>
                Published{" "}
                <b>
                  <time dateTime={isoDate(post.date)}>{formatDate(post.date)}</time>
                </b>
              </div>
              {post.updated !== post.date ? (
                <div>
                  Updated{" "}
                  <b>
                    <time dateTime={isoDate(post.updated)}>{formatDate(post.updated)}</time>
                  </b>
                </div>
              ) : null}
              <div>
                Read <b>{post.readingMinutes} min</b>
              </div>
              <div>
                Words <b>{post.wordCount.toLocaleString("en-US")}</b>
              </div>
            </dl>
          </div>
        </header>

        <CoverArt cover={post.cover} className="article__cover" label={post.category} />

        <div className="layout">
          <div>
            <TableOfContents items={post.toc} variant="inline" />

            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: post.html }}
              itemProp="articleBody"
            />

            {post.faq.length > 0 ? (
              <section className="faq" aria-labelledby="faq-heading" id="faq">
                <p className="eyebrow">FAQ</p>
                <h2 id="faq-heading">Frequently asked questions</h2>
                <ul className="faq__list">
                  {post.faq.map((item) => (
                    <li className="faq__item" key={item.question}>
                      <h3 className="faq__q">{item.question}</h3>
                      <p className="faq__a">{item.answer}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <aside className="authorbox" aria-label="About the author">
              <span className="avatar" aria-hidden="true">
                TZ
              </span>
              <div className="authorbox__body">
                <p className="authorbox__name">{site.name}</p>
                <p className="authorbox__role">Full-stack developer · {site.tagline}</p>
                <p>
                  I build React, Next.js and WebGL interfaces and spend most of my time making them
                  faster. If something here is wrong or you measured a different result, tell me —
                  I would rather correct the article than be right.
                </p>
                <div className="authorbox__links">
                  <a className="btn" href={`mailto:${site.email}`}>
                    Email
                  </a>
                  <a
                    className="btn"
                    href={site.social[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                  <a
                    className="btn"
                    href={site.social[1]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    X / Twitter
                  </a>
                </div>
              </div>
            </aside>

            <ShareRow url={url} title={post.title} />
          </div>

          <div>
            <TableOfContents items={post.toc} variant="rail" />
          </div>
        </div>
      </article>

      <section className="section" aria-labelledby="next-heading">
        <div className="shell">
          <div className="section__head">
            <h2 id="next-heading">Keep reading</h2>
            <p className="section__note">
              <Link href="/en/blog">All articles</Link>
            </p>
          </div>

          <div className="nextup">
            {prev ? (
              <Link className="nextup__card" href={`/en/blog/${prev.slug}`}>
                <span className="nextup__dir">← Newer</span>
                <span className="nextup__title">{prev.title}</span>
                <span className="card__meta">{prev.readingMinutes} min read</span>
              </Link>
            ) : null}
            {next ? (
              <Link className="nextup__card" href={`/en/blog/${next.slug}`}>
                <span className="nextup__dir">Older →</span>
                <span className="nextup__title">{next.title}</span>
                <span className="card__meta">{next.readingMinutes} min read</span>
              </Link>
            ) : null}
            {!prev && !next ? (
              <Link className="nextup__card" href="/en/blog">
                <span className="nextup__dir">Journal</span>
                <span className="nextup__title">Back to all articles</span>
                <span className="card__meta">{blog.description}</span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cta-heading">
        <div className="shell">
          <div className="band">
            <div className="band__inner">
              <div>
                <p className="eyebrow">From the same toolbox</p>
                <h2 id="cta-heading">See the pipeline running in production</h2>
                <p>
                  The scroll pipeline described above is the one powering the home page. Scroll it,
                  open DevTools, and check the frame timing for yourself.
                </p>
              </div>
              <div className="band__actions">
                <Link className="btn btn--solid" href="/en/">
                  View the site
                </Link>
                <a className="btn" href="/feed.xml">
                  RSS
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="shell footer__base" style={{ paddingBottom: "2rem" }}>
        <span>
          Last updated <time dateTime={isoDate(post.updated)}>{formatDateLong(post.updated)}</time>
        </span>
        <span>{post.tags.join(" · ")}</span>
      </p>
    </>
  );
}
