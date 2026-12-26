import { getAllPosts } from "@/lib/blog/posts";
import { site } from "@/lib/blog/config";
import { JournalLanguage } from "./JournalLanguage";
import "./blog.css";

export function BlogShell({ children, fa = false }: { children: React.ReactNode; fa?: boolean }) {
  const home = fa ? "/" : "/en/";
  return (
    <div className="blog">
      <a className="skip-link" href="#main">{fa ? "رفتن به محتوا" : "Skip to content"}</a>
      <header className="topbar">
        <nav className="shell topbar__inner" aria-label={fa ? "منوی اصلی" : "Primary"}>
          <a className="brand" href={home + "#top"}>
            <span className="brand__dot" />{fa ? "طاها زلفی" : site.name}
          </a>
          <div className="topnav">
            <a className="topnav__link" href={home + "blog/"}>{fa ? "وبلاگ" : "Journal"}</a>
            <JournalLanguage translations={getAllPosts(!fa).map(post => post.slug)} />
          </div>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="shell footer__base">
        <a href={home + "#projects"}>{fa ? "پروژه‌ها" : "Projects"}</a>
        <a href={home + "#contact"}>{fa ? "تماس با من" : "Contact"}</a>
        <a href={site.social[0]}>GitHub</a>
        <a href={fa ? "/fa-feed.xml" : "/feed.xml"}>{fa ? "خوراک RSS" : "RSS feed"}</a>
      </footer>
    </div>
  );
}
