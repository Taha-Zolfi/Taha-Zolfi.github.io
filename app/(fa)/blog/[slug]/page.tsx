import { notFound } from "next/navigation";
import { CodeEnhancer } from "@/components/blog/CodeEnhancer";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ShareRow } from "@/components/blog/ShareRow";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { absoluteUrl } from "@/lib/blog/config";
import { formatDate } from "@/lib/blog/format";
import { getAllPosts, getPost } from "@/lib/blog/posts";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts(true).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug, true);
  if (!post) notFound();
  const { title, description } = post;
  const url = `/blog/${slug}/`;
  return {
    title, description,
    alternates: { canonical: url, languages: { fa: url, en: "/en" + url } },
    openGraph: { title, description, url, locale: "fa_IR", type: "article" },
    twitter: { title, description },
  };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug, true);
  if (!post) notFound();
  return (
    <article className="shell article">
      <ReadingProgress />
      <CodeEnhancer />
      <header className="article__head">
        <p className="eyebrow">{post.category}</p>
        <h1 className="article__title">{post.title}</h1>
        <p className="article__standfirst">{post.excerpt}</p>
        <p>طاها زلفی · <time dateTime={post.date}>{formatDate(post.date, true)}</time> · {post.readingMinutes} دقیقه مطالعه</p>
      </header>
      <div className="layout">
        <div>
          <TableOfContents fa items={post.toc} variant="inline" />
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.faq.length > 0 && (
            <section className="faq">
              <h2>پرسش‌های متداول</h2>
              {post.faq.map(item => (
                <div className="faq__item" key={item.question}>
                  <h3 className="faq__q">{item.question}</h3>
                  <p className="faq__a">{item.answer}</p>
                </div>
              ))}
            </section>
          )}
          <ShareRow fa title={post.title} url={absoluteUrl(`/blog/${slug}/`)} />
        </div>
        <TableOfContents fa items={post.toc} variant="rail" />
      </div>
    </article>
  );
}
