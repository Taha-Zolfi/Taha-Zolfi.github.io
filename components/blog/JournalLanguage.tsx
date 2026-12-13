"use client";

import { usePathname } from "next/navigation";
import { LanguageLink } from "../LanguageLink";

export function JournalLanguage() {
  const pathname = usePathname();
  return <LanguageLink fa={!pathname.startsWith("/en/")} path={pathname.replace(/^\/en\//, "/")} />;
}
