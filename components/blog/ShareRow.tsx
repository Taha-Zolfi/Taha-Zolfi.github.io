"use client";

import { useState } from "react";

/**
 * Share targets are plain links — they work without JavaScript and do
 * not load a third-party widget. Only "Copy link" needs the client.
 */
export function ShareRow({ url, title, fa = false }: { fa?: boolean; url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="share">
      <p className="share__label">{fa ? "اشتراک‌گذاری" : "Share"}</p>
      <div className="share__links">
        <a
          className="share__link"
          href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
        <a
          className="share__link"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <a
          className="share__link"
          href={`https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Hacker&nbsp;News
        </a>
        <button type="button" className="share__link" onClick={copy}>
          {fa ? (copied ? "کپی شد" : "کپی پیوند") : (copied ? "Link copied" : "Copy link")}
        </button>
      </div>
    </div>
  );
}
