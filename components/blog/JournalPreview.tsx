import { getAllPosts, toLink } from "@/lib/blog/posts";
import { PostCard } from "./PostCard";

export function JournalPreview({ fa }: { fa: boolean }) {
  const posts = getAllPosts(fa);
  const lead = posts.find(post => post.featured) ?? posts[0];
  if (!lead) return null;
  const more = posts.filter(post => post !== lead).slice(0, 3);

  return (
    <section className="journal-preview pc-shell" id="journal" aria-labelledby="journal-heading">
      <header>
        <h2 id="journal-heading">{fa ? "تازه‌های وبلاگ" : "Latest writing"}<span className="pc-period" /></h2>
        <a href={fa ? "/blog/" : "/en/blog/"}>
          {fa ? "همهٔ نوشته‌ها" : "All articles"} <span aria-hidden="true">{fa ? "←" : "→"}</span>
        </a>
      </header>
      <div className="journal-preview__inner">
        <PostCard post={toLink(lead)} fa={fa} mode="lead" />
        <div className="journal-preview__list">
          {more.map(post => <PostCard key={post.slug} post={toLink(post)} fa={fa} mode="row" />)}
        </div>
      </div>
    </section>
  );
}
