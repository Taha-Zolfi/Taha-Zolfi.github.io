"use client";

import { useState } from "react";
import type { PostLink } from "@/lib/blog/types";
import { PostCard } from "./PostCard";

function normalize(text: string) {
  return text.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c\u064b-\u065f]/g, "");
}

export function Archive({ fa, posts }: { fa: boolean; posts: PostLink[] }) {
  const [query, setQuery] = useState("");
  const term = normalize(query);
  const matches = term ? posts.filter(post =>
    [post.title, post.category, post.excerpt, ...post.tags].some(field => normalize(field).includes(term))
  ) : posts;
  const label = fa ? "جست‌وجو در نوشته‌ها" : "Search articles";
  return (
    <>
      <div className="journal-tools">
        <label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input type="search" dir="auto" aria-label={label} placeholder={label}
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <span role="status">{matches.length.toLocaleString(fa ? "fa-IR" : "en")} {fa ? "نوشته" : matches.length === 1 ? "article" : "articles"}</span>
      </div>
      <div className="journal-grid">
        {matches.map((post, index) => <PostCard key={post.slug} post={post} fa={fa} priority={index === 0} />)}
      </div>
      {!matches.length && (
        <p>{fa ? "چیزی با این عبارت پیدا نشد. " : "No results. "}
          <button type="button" onClick={() => setQuery("")}>{fa ? "همهٔ نوشته‌ها" : "Show all articles"}</button>
        </p>
      )}
    </>
  );
}
