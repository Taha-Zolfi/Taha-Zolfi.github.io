import { PostCard } from "@/components/blog/PostCard";
import { getAllPosts, toLink } from "@/lib/blog/posts";

const title = "یادداشت‌های فنی";
const description = "تجربه‌های من از ساخت رابط‌های کاربری سریع با React و WebGL";
export const metadata = {
  title, description,
  alternates: { canonical: "/blog/", languages: { fa: "/blog/", en: "/en/blog/" } },
  openGraph: { title, description, url: "/blog/", locale: "fa_IR" },
  twitter: { title, description },
};

export default function Journal() {
  const posts = getAllPosts(true);
  return (
    <section className="shell section">
      <header className="article__head">
        <h1 className="article__title">{title}</h1>
        <p className="article__standfirst">{description}</p>
      </header>
      <ul className="cards">
        {posts.map((post, index) => (
          <li key={post.slug}>
            <PostCard fa post={toLink(post)} featured={post.featured} headingLevel={2} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}
