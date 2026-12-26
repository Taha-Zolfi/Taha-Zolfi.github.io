import type { Metadata } from "next";
import { JsonLd } from "@/components/blog/JsonLd";
import { absoluteUrl, site } from "@/lib/blog/config";
import { studies } from "@/lib/work";

const title = "نمونه‌کارهای برنامه‌نویسی فول‌استک و طراحی وب";
const description = "مروری بر تجربهٔ طاها زلفی در توسعهٔ فرانت‌اند و بک‌اند با Next.js و PostgreSQL، از فروشگاه اینترنتی تا نرم‌افزار مدیریت سفارش و رابط چت فارسی.";
const url = absoluteUrl("/work/");

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", title, description, url, locale: "fa_IR", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
};

export default function Work() {
  return <>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url, inLanguage: "fa",
      author: { "@id": site.url + "/#person" },
      mainEntity: { "@type": "ItemList", itemListElement: studies.map((item, index) => ({
        "@type": "ListItem", position: index + 1, name: item.title, url: absoluteUrl("/work/" + item.slug + "/"),
      })) },
    }} />
    <header>
      <span>طاها زلفی · توسعه‌دهندهٔ فول‌استک</span>
      <h1>نمونه‌کارهای طراحی و توسعهٔ وب</h1>
      <p>کارم را با طراحی گرافیک شروع کردم. امروز با React و Next.js رابط کاربری می‌سازم و با TypeScript و PostgreSQL روی منطق برنامه و داده‌ها کار می‌کنم.</p>
      <p>برای بررسی تجربهٔ بک‌اند، از <a href="/work/tehroon-wood/">سبد خرید طهروون وود</a> شروع کنید. اگر طراحی تعامل برایتان مهم‌تر است، <a href="/work/maya/">رابط گفت‌وگوی مایا</a> و <a href="/work/charkhonak/">ویرایشگر چرخونک</a> را ببینید.</p>
    </header>
    {studies.map((item, i) => <section key={item.slug}>
      <span>{(i + 1).toLocaleString("fa-IR", { minimumIntegerDigits: 2 })} / {item.name} · {item.role}</span>
      <h2><a href={`/work/${item.slug}/`}>{item.title}</a></h2>
      <p>{item.summary}</p>
    </section>)}
  </>;
}
