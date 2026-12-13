/**
 * Structured data injector.
 *
 * Rendered inline in the server response so crawlers see it without
 * executing anything. `<` is escaped to keep a stray string from ever
 * terminating the script element early.
 */
export function JsonLd({ data }: { data: unknown }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
