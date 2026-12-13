import Link from "next/link";

import { formatDate, isoDate } from "@/lib/blog/format";
import type { PostLink } from "@/lib/blog/types";
import { CoverArt } from "./CoverArt";

export function PostCard({
  post,
  featured = false,
  headingLevel = 3,
  index = 0,
}: {
  post: PostLink;
  featured?: boolean;
  headingLevel?: 2 | 3;
  index?: number;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className={`card${featured ? " card--featured" : ""}`}>
      <CoverArt cover={post.cover} className="card__cover" label={post.category} />

      <div className="card__body">
        <div className="card__topline">
          <span className="card__index">{String(index + 1).padStart(2, "0")}</span>
          {featured ? <p className="card__flag">Featured dispatch</p> : <span className="card__category">{post.category}</span>}
        </div>

        <p className="card__meta">
          <time dateTime={isoDate(post.date)}>{formatDate(post.date)}</time>
          <span className="dot" aria-hidden="true" />
          <span>{post.readingMinutes} min read</span>
        </p>

        <Heading className="card__title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </Heading>

        <p className="card__excerpt">{post.excerpt}</p>

        <div className="card__foot">
          <span className="card__more" aria-hidden="true">
            Read dispatch
            <svg className="card__arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span className="card__category card__category--foot">{post.category}</span>
        </div>
      </div>
    </article>
  );
}
