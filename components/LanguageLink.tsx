export function LanguageLink({ fa, path = "/" }: { fa: boolean; path?: string }) {
  const language = fa ? "en" : "fa";
  return (
    <a className="language-link" lang={language} hrefLang={language}
       href={fa ? "/en" + path : path}>
      <svg viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="currentColor" />
        <g stroke="#04281e" strokeWidth="1.45" transform="rotate(-25 16 16)">
          <circle cx="16" cy="16" r="9" />
          <ellipse cx="16" cy="16" rx="4" ry="9" />
          <path d="M7 16h18" />
          <ellipse cx="16" cy="16" rx="13" ry="3.6" transform="rotate(45 16 16)" strokeWidth="1" />
        </g>
      </svg>
      {fa ? "English" : "فارسی"}
    </a>
  );
}
