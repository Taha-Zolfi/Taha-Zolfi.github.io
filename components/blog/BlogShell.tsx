import { JournalLanguage } from "./JournalLanguage";
import Link from "next/link";

import { blog as blogMeta, site } from "@/lib/blog/config";
import { ReadingProgress } from "./ReadingProgress";
import "./blog.css";

const NAV = [
  { href: "/en/", label: "Home" },
  { href: "/en/blog", label: "Journal" },
  { href: "/feed.xml", label: "RSS" },
];

/**
 * Shared chrome for every blog route: skip link, sticky header, footer.
 *
 * The header is the site's main internal-linking surface on these pages,
 * so it always exposes Home, Journal and RSS as real crawlable anchors.
 */
export function BlogShell({
  children,
  showProgress = false,
}: {
  children: React.ReactNode;
  showProgress?: boolean;
}) {
  const year = new Date().getFullYear();

  return (
    <div className="blog">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {showProgress ? <ReadingProgress /> : null}

      <header className="topbar">
        <div className="shell topbar__inner">
          <Link className="brand" href="/en/" aria-label={`${site.name} — home`}>
            <span className="brand__dot" aria-hidden="true" />
            <span className="brand__name">{site.name}</span>
            <span className="brand__sub">{blogMeta.title} / Engineering notes</span>
          </Link>

          <nav className="topnav" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.href}
                className="topnav__link"
                href={item.href}
                aria-current={item.href === "/en/blog" ? "page" : undefined}
                data-optional={item.href === "/feed.xml" ? "true" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <JournalLanguage />
            <a className="topnav__cta" href={`mailto:${site.email}`}>
              Let&apos;s talk
            </a>
          </nav>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="footer">
        <div className="shell footer__inner">
          <div>
            <Link className="brand" href="/en/">
              <span className="brand__dot" aria-hidden="true" />
              {site.name}
            </Link>
            <p className="footer__lede">{site.tagline}</p>
          </div>

          <div>
            <p className="footer__title">Explore</p>
            <ul className="footer__list">
              <li>
                <Link href="/en/">Home</Link>
              </li>
              <li>
                <Link href="/en/blog">{blogMeta.title}</Link>
              </li>
              <li>
                <a href="/feed.xml">RSS feed</a>
              </li>
              <li>
                <a href="/sitemap.xml">Sitemap</a>
              </li>
            </ul>
          </div>

          <div>
            <p className="footer__title">Elsewhere</p>
            <ul className="footer__list">
              <li>
                <a href={`mailto:${site.email}`}>Email</a>
              </li>
              <li>
                <a href={site.social[0]} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={site.social[1]} target="_blank" rel="noopener noreferrer">
                  X / Twitter
                </a>
              </li>
              <li>
                <a href={site.social[2]} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="shell footer__base">
          <span>
            © {year} {site.name}
          </span>
          <span>Built with Next.js · {blogMeta.title}</span>
        </div>
      </footer>
    </div>
  );
}
