export function LanguageLink({ fa, path = "/" }: { fa: boolean; path?: string }) {
  const language = fa ? "en" : "fa";
  return (
    <a className="language-link" lang={language} hrefLang={language}
       href={fa ? "/en" + path : path}>
      {fa ? "English" : "فارسی"}
    </a>
  );
}
