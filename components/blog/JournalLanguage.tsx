"use client";

import { usePathname } from "next/navigation";
import { LanguageLink } from "../LanguageLink";

export function JournalLanguage({ translations }: { translations: string[] }) {
  const pathname = usePathname();
  const path = pathname.replace(/^\/en\//, "/");
  const slug = path.split("/")[2];
  const destination = slug && translations.includes(slug) ? `/blog/${slug}/` : "/blog/";
  return <LanguageLink fa={!pathname.startsWith("/en/")} path={destination} />;
}
