export function LanguageLink({ fa, path = "/" }: { fa: boolean; path?: string }) {
  const language = fa ? "en" : "fa";
  return (
    <a className="language-link" lang={language} hrefLang={language}
       dir={fa ? "ltr" : "rtl"} href={fa ? "/en" + path : path}>
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
           strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <ellipse cx="12" cy="12" rx="4" ry="9.5" />
        <path d="M2.5 12h19" />
      </svg>
      {fa ? "English" : "فارسی"}
    </a>
  );
}
