import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/components/FeaturedProjects";
import { JsonLd } from "@/components/blog/JsonLd";
import { absoluteUrl, site } from "@/lib/blog/config";
import { studies } from "@/lib/work";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return studies.map(({ slug }) => ({ slug }));
}

function study(slug: string) {
  const item = studies.find(s => s.slug === slug);
  if (!item) notFound();
  return { ...item, url: absoluteUrl("/work/" + slug + "/") };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary: description, url } = study((await params).slug);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, locale: "fa_IR", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const item = study((await params).slug);
  const project = projects(true).find(p => p.id === item.slug);
  if (!project) notFound();
  const { Artwork } = project;
  return <article>
    <JsonLd data={[{
      "@context": "https://schema.org", "@type": "Article", headline: item.title, description: item.summary,
      mainEntityOfPage: item.url, url: item.url, inLanguage: "fa", author: { "@id": site.url + "/#person" },
    }, {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [["طاها زلفی", absoluteUrl()], ["نمونه‌کارها", absoluteUrl("/work/")], [item.title, item.url]]
        .map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })),
    }]} />
    <header className="work-hero">
      <div>
        <span>{item.name} · {item.role}</span>
        <h1>{item.title}</h1>
        <p>{item.summary}</p>
        <bdi dir="ltr">{project.tags.join("  /  ")}</bdi>
      </div>
      <div className="work-art"><Artwork /></div>
    </header>
    <section>
      <h2>{item.question}</h2>
      <p>{item.analysis}</p>
      <p>{item.example}</p>
      <h2>سه نکته برای بررسی در پروژه‌های مشابه</h2>
      <ul>{item.checks.map(check => <li key={check}>{check}</li>)}</ul>
    </section>
    <section>
      <span>یادداشت فنی مرتبط</span>
      <h2><a href={`/blog/${item.reading[0]}/`}>{item.reading[1]}</a></h2>
      <div className="work-links">
        <a href="/work/">همهٔ نمونه‌کارها</a>
        {project.url && <a href={project.url}>سایت {item.name}</a>}
      </div>
    </section>
  </article>;
}
