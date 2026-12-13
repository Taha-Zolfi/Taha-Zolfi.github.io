import type { Metadata } from "next";
import { absoluteUrl, site } from "@/lib/blog/config";
import { getAllPosts, toLink } from "@/lib/blog/posts";
import { Archive } from "./Archive";
import { JsonLd } from "./JsonLd";

export function journalMetadata(fa: boolean): Metadata {
  const title = fa ? "وبلاگ برنامه‌نویسی وب، سئو و طراحی رابط کاربری" : "Journal on web development, SEO and design";
  const description = fa
    ? "آموزش‌های کاربردی طاها زلفی دربارهٔ سرعت سایت، طراحی فارسی، سئوی فروشگاه و برنامه‌نویسی بک‌اند، با نمونه کد و تمرین."
    : "Practical notes on web performance, Persian typography, ecommerce SEO and backend development with code and reproducible examples.";
  const url = fa ? "/blog/" : "/en/blog/";
  return {
    title, description,
    alternates: {
      canonical: url, languages: { fa: "/blog/", en: "/en/blog/" },
      types: { "application/rss+xml": fa ? "/fa-feed.xml" : "/feed.xml" },
    },
    openGraph: { title, description, url, locale: fa ? "fa_IR" : "en_US", images: ["/journal/lcp-1280.webp"] },
    twitter: { title, description, card: "summary_large_image", images: ["/journal/lcp-1280.webp"] },
  };
}

export function Journal({ fa }: { fa: boolean }) {
  const posts = getAllPosts(fa);
  const url = absoluteUrl(fa ? "/blog/" : "/en/blog/");
  const name = fa ? "یادداشت‌های طاها" : "Taha’s journal";
  return (
    <section className="shell journal-index">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Blog", name, url,
        "@id": url + "#blog", inLanguage: fa ? "fa" : "en",
        author: { "@id": site.url + "/#person" },
        blogPost: posts.map(post => ({
          "@type": "BlogPosting", headline: post.title, datePublished: post.date,
          url: url + post.slug + "/", "@id": url + post.slug + "/#article",
          image: absoluteUrl(post.cover.src),
        })),
      }} />
      <h1>{name}<span aria-hidden="true">.</span></h1>
      <p>{fa ? "چیزهایی که موقع ساختن سایت‌ها یاد می‌گیرم، با کدی که می‌تونی خودت امتحان کنی." : "Things I learn while building for the web, with code you can try."}</p>
      <Archive fa={fa} posts={posts.map(toLink)} />
    </section>
  );
}
