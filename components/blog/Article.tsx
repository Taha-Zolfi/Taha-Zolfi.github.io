import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { absoluteUrl, site } from "@/lib/blog/config";
import { studies } from "@/lib/work";
import { formatDate } from "@/lib/blog/format";
import { getAdjacentPosts, getPost } from "@/lib/blog/posts";
import { CodeEnhancer } from "./CodeEnhancer";
import { CoverArt } from "./CoverArt";
import { JsonLd } from "./JsonLd";
import { ReadingProgress } from "./ReadingProgress";
import { ShareRow } from "./ShareRow";
import { TableOfContents } from "./TableOfContents";

export function articleMetadata(slug: string, fa: boolean): Metadata {
  const post = getPost(slug, fa);
  if (!post) notFound();
  const { title, description, cover } = post;
  const path = `/blog/${slug}/`;
  const languages = { fa: path, en: "/en" + path };
  const url = fa ? languages.fa : languages.en;
  return {
    title, description, keywords: post.tags, category: post.category,
    authors: [{ name: fa ? "طاها زلفی" : site.name, url: site.url }],
    alternates: { canonical: url, languages },
    openGraph: {
      title, description, url, type: "article", siteName: site.name,
      locale: fa ? "fa_IR" : "en_US", publishedTime: post.date, modifiedTime: post.updated,
      authors: [site.url], section: post.category, tags: post.tags,
      images: [{ url: cover.src, alt: cover.alt, width: 1280, height: 720 }],
    },
    twitter: { title, description, creator: site.twitter, card: "summary_large_image", images: [cover.src] },
  };
}

export function Article({ slug, fa }: { slug: string; fa: boolean }) {
  const post = getPost(slug, fa);
  if (!post) notFound();
  const related = fa && studies.find(item => item.reading[0] === slug);
  const { prev, next } = getAdjacentPosts(slug, fa);
  const home = fa ? "/" : "/en/";
  const journal = home + "blog/";
  const url = absoluteUrl(journal + slug + "/");
  const person = { "@id": site.url + "/#person" };
  const name = fa ? "طاها زلفی" : site.name;
  const label = fa ? "وبلاگ" : "Journal";
  const article = {
    "@context": "https://schema.org", "@type": "BlogPosting", "@id": url + "#article",
    url, mainEntityOfPage: url, isPartOf: { "@id": absoluteUrl(journal) + "#blog" },
    headline: post.title, abstract: post.excerpt, description: post.description,
    datePublished: post.date, dateModified: post.updated, wordCount: post.wordCount,
    timeRequired: `PT${post.readingMinutes}M`, articleSection: post.category,
    keywords: post.tags.join(", "), inLanguage: fa ? "fa" : "en",
    author: person, publisher: person, image: absoluteUrl(post.cover.src),
  };
  const breadcrumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name, item: absoluteUrl(home) },
      { "@type": "ListItem", position: 2, name: label, item: absoluteUrl(journal) },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: post.faq.map(item => ({
      "@type": "Question", name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <article className="shell article">
      <JsonLd data={post.faq.length ? [article, breadcrumbs, faq] : [article, breadcrumbs]} />
      <ReadingProgress />
      <CodeEnhancer />
      <header className="article__head">
        <p className="eyebrow"><a href={journal}>{label}</a> / {post.category}</p>
        <h1 className="article__title">{post.title}</h1>
        <p className="article__standfirst">{post.excerpt}</p>
        <div className="byline">
          <a href={home + "#top"}>{name}</a>
          <time dateTime={post.date}>{formatDate(post.date, fa)}</time>
          <span>{post.readingMinutes.toLocaleString(fa ? "fa-IR" : "en")} {fa ? "دقیقه مطالعه" : "min read"}</span>
          {post.date !== post.updated && (
            <time dateTime={post.updated}>{fa ? "به‌روزرسانی" : "Updated"} {formatDate(post.updated, fa)}</time>
          )}
        </div>
      </header>
      <div className="article__cover">
        <CoverArt cover={post.cover} priority sizes="(max-width: 1200px) 94vw, 1160px" />
      </div>
      <div className="layout">
        <div>
          <TableOfContents fa={fa} items={post.toc} variant="inline" />
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.faq.length > 0 && (
            <section className="faq">
              <h2>{fa ? "پرسش‌های متداول" : "Frequently asked questions"}</h2>
              {post.faq.map(item => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </section>
          )}
          {related && (
            <p className="prose">نمونه‌کار مرتبط · <a href={`/work/${related.slug}/`}>{related.title}</a></p>
          )}
          <ShareRow fa={fa} title={post.title} url={url} />
          <aside className="authorbox">
            <a href={home + "#top"}>{name}</a>
            <p>{fa ? "دربارهٔ وب می‌نویسم. اگه این روش رو امتحان کردی و نتیجهٔ متفاوتی گرفتی، دوست دارم بدونم." : "I write about building for the web. If you tried this and got a different result, I’d love to hear about it."}</p>
            <a href={home + "#contact"}>{fa ? "تماس با من" : "Get in touch"}</a>
          </aside>
        </div>
        <TableOfContents fa={fa} items={post.toc} variant="rail" />
      </div>
      <nav className="more-notes" aria-label={fa ? "نوشته‌های دیگر" : "Keep reading"}>
        {[prev, next].map(other => other && (
          <a key={other.slug} href={journal + other.slug + "/"}>
            <CoverArt cover={other.cover} sizes="110px" />
            <strong>{other.title}</strong>
          </a>
        ))}
        <a href={journal}>{fa ? "همهٔ نوشته‌ها ←" : "All articles →"}</a>
      </nav>
    </article>
  );
}
