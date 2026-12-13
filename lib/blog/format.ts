/**
 * Date + number formatting.
 *
 * Locale and time zone are pinned on purpose: the same string has to be
 * produced on the server and again during hydration, or React throws a
 * text-content mismatch.
 */
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const longFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string, fa = false): string {
  if (fa) return new Date(iso).toLocaleDateString("fa-IR", { dateStyle: "long", timeZone: "Asia/Tehran" });
  return dateFormatter.format(new Date(iso));
}

export function formatDateLong(iso: string): string {
  return longFormatter.format(new Date(iso));
}

/** `<time datetime="...">` wants a machine-readable date, not a pretty one. */
export function isoDate(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
