"use client";

import { useEffect, useState } from "react";

export type TocEntry = { id: string; text: string; level: 2 | 3 };

/**
 * Sticky table of contents on desktop, collapsible <details> on narrow
 * screens. The active heading is tracked with IntersectionObserver and
 * written straight to the DOM class list, so scrolling the article does
 * not re-render React.
 */
export function TableOfContents({
  items,
  fa = false,
  variant = "rail",
}: {
  items: TocEntry[];
  fa?: boolean;
  variant?: "rail" | "inline";
}) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-100px 0px -68% 0px", threshold: [0, 1] }
    );

    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const list = (
    <ol className="toc__list">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={`toc__link${item.level === 3 ? " toc__link--3" : ""}${
              active === item.id ? " is-active" : ""
            }`}
            aria-current={active === item.id ? "true" : undefined}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "inline") {
    return (
      <details className="toc toc--inline">
        <summary>
          <p className="toc__title">{fa ? "در این مقاله" : "On this page"} · {items.length.toLocaleString(fa ? "fa-IR" : "en")} {fa ? "بخش" : "sections"}</p>
          <span className="eyebrow" aria-hidden="true">
            +
          </span>
        </summary>
        {list}
      </details>
    );
  }

  return (
    <nav className="toc" aria-label={fa ? "فهرست مطالب" : "Table of contents"}>
      <p className="toc__title">{fa ? "در این مقاله" : "On this page"}</p>
      {list}
      <p className="toc__meter">{items.length.toLocaleString(fa ? "fa-IR" : "en")} {fa ? "بخش" : "sections"}</p>
    </nav>
  );
}
