import { Marked, type Token, type Tokens } from "marked";

/* ============================================================
   MARKDOWN → HTML
   ------------------------------------------------------------
   Runs at build time only (every blog route is statically
   generated), so the output is plain HTML in the initial
   response. Crawlers never have to execute JavaScript to read a
   single word of an article.

   Three small extensions on top of GitHub-flavoured markdown:

     1. headings get stable slug ids + a permalink anchor, so the
        table of contents and Google's "Jump to" sitelinks both
        have something to point at;
     2. code fences get a language label and a DOM hook for the
        copy button;
     3. external links get rel/target without the author having to
        write raw HTML.
   ============================================================ */

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return base || "section";
}

/** Duplicate-safe ids. Reset before every pass so both passes agree. */
const idCounts = new Map<string, number>();
export function resetIds(): void {
  idCounts.clear();
}
function makeId(text: string): string {
  const base = slugify(text);
  const n = idCounts.get(base) ?? 0;
  idCounts.set(base, n + 1);
  return n === 0 ? base : `${base}-${n}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .trim();
}

const marked = new Marked({ gfm: true, breaks: false, pedantic: false });

/* eslint-disable @typescript-eslint/no-explicit-any */
marked.use({
  renderer: {
    heading(this: any, token: Tokens.Heading) {
      const inner = this.parser.parseInline(token.tokens);
      const plain = stripHtml(inner);
      const id = makeId(plain);
      const anchor =
        token.depth === 2 || token.depth === 3
          ? `<a class="h-anchor" href="#${id}" aria-label="${/[آ-ی]/.test(plain) ? "پیوند به" : "Permalink to"} ${escapeHtml(plain)}" tabindex="-1">#</a>`
          : "";
      return `<h${token.depth} id="${id}" tabindex="-1">${inner}${anchor}</h${token.depth}>\n`;
    },

    code(this: any, token: Tokens.Code) {
      const lang = (token.lang ?? "").split(/\s+/)[0] || "text";
      const label = lang === "text" ? "" : `<span class="code-lang">${escapeHtml(lang)}</span>`;
      return (
        `<figure class="code-block" data-lang="${escapeHtml(lang)}">` +
        `<figcaption class="code-head">${label}</figcaption>` +
        `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(token.text)}</code></pre>` +
        `</figure>\n`
      );
    },

    link(this: any, token: Tokens.Link) {
      const inner = this.parser.parseInline(token.tokens);
      const href = token.href ?? "";
      const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
      const external = /^https?:\/\//i.test(href);
      const rel = external ? ' rel="noopener noreferrer nofollow"' : "";
      const target = external ? ' target="_blank"' : "";
      return `<a href="${escapeHtml(href)}"${title}${target}${rel}>${inner}</a>`;
    },
  },
});
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Pull h2/h3 out of the token tree to build the table of contents. */
function walk(tokens: Token[], out: { id: string; text: string; level: 2 | 3 }[]): void {
  for (const token of tokens) {
    if (token.type === "heading" && (token.depth === 2 || token.depth === 3)) {
      const text = stripHtml(String(token.text ?? ""));
      out.push({ id: makeId(text), text, level: token.depth as 2 | 3 });
    }
    const nested = (token as { tokens?: Token[] }).tokens;
    if (nested) walk(nested, out);
  }
}

/** Plain-text word count, used for reading time. */
export function countWords(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\-[\]()!]/g, " ");
  return text.split(/\s+/).filter(Boolean).length;
}

export type RenderResult = {
  html: string;
  toc: { id: string; text: string; level: 2 | 3 }[];
  wordCount: number;
};

/**
 * Render markdown once and return HTML + TOC. Two passes are run over the
 * same token stream (one to collect headings, one to emit HTML) with the id
 * counter reset in between, so TOC anchors always match heading ids.
 */
export function renderMarkdown(markdown: string): RenderResult {
  const tokens = marked.lexer(markdown);

  resetIds();
  const toc: { id: string; text: string; level: 2 | 3 }[] = [];
  walk(tokens as Token[], toc);

  resetIds();
  const html = marked.parser(tokens);

  return { html, toc, wordCount: countWords(markdown) };
}
