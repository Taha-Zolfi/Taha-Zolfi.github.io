import { JournalLanguage } from "@/components/blog/JournalLanguage";
import "@/components/blog/blog.css";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="blog">
      <a className="skip-link" href="#main">رفتن به محتوا</a>
      <header className="topbar">
        <nav className="shell topbar__inner" aria-label="منوی اصلی">
          <a className="brand" href="/"><span className="brand__dot" />طاها زلفی</a>
          <div className="topnav">
            <a className="topnav__link" href="/blog/">وبلاگ</a>
            <JournalLanguage />
          </div>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="shell footer__base">
        <a href="/#top">دربارهٔ من</a>
        <a href="/#contact">تماس</a>
        <a href="/feed.xml">خوراک RSS انگلیسی</a>
      </footer>
    </div>
  );
}
