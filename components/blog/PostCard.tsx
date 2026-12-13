import type { PostLink } from "@/lib/blog/types";
import { formatDate } from "@/lib/blog/format";
import { CoverArt } from "./CoverArt";

export function PostCard({ post, fa, mode = "grid", priority = false }: {
  post: PostLink;
  fa: boolean;
  mode?: "lead" | "row" | "grid";
  priority?: boolean;
}) {
  const Heading = mode === "grid" ? "h2" : "h3";
  const sizes = {
    lead: "(max-width: 860px) 92vw, 48vw",
    row: "(max-width: 560px) 26vw, 160px",
    grid: "(max-width: 620px) 92vw, (max-width: 900px) 44vw, 380px",
  };
  return (
    <article className={`note note--${mode}`}>
      <a href={`${fa ? "" : "/en"}/blog/${post.slug}/`}>
        <div className="note__visual">
          <CoverArt cover={post.cover} priority={priority} sizes={sizes[mode]} />
        </div>
        <div className="note__body">
          <div className="note__meta">
            <span>{post.category}</span>
            <span>{post.readingMinutes.toLocaleString(fa ? "fa-IR" : "en")} {fa ? "دقیقه" : "min read"}</span>
          </div>
          <Heading>{post.title}</Heading>
          {mode !== "row" && <p>{post.excerpt}</p>}
          {mode === "grid" && <time dateTime={post.date}>{formatDate(post.date, fa)}</time>}
        </div>
        <span className="note__arrow" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={fa ? "M18 18 6 6M6 17V6h11" : "M6 18 18 6M7 6h11v11"} />
          </svg>
        </span>
      </a>
    </article>
  );
}
