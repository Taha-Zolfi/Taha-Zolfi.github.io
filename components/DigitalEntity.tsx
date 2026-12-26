"use client";

import { site } from "@/lib/blog/config";
import { LanguageLink } from "./LanguageLink";
import { useEffect, useRef } from "react";
import { initDigitalEntity } from "@/lib/digitalEntity";

function Portrait() {
  return (
    <div className="stage" id="stage" aria-hidden="true">
      <span className="cat-perch" data-cat-perch="" />
      <div className="orbit">
        <i /><i /><i /><i />
      </div>
      {/* Also serves as the illustration before WebGL is ready or if unavailable. */}
      <svg className="portrait-still" viewBox="0 0 300 300" fill="none">
        <defs>
          <linearGradient id="entity-shell" x1="0" y1="0" x2="0.7" y2="1">
            <stop stopColor="#d9fff3" />
            <stop offset=".35" stopColor="#357061" />
            <stop offset=".88" stopColor="#071b1c" />
            <stop offset="1" stopColor="#278561" />
          </linearGradient>
        </defs>
        <g transform="rotate(-6 150 150)">
          <rect x="39" y="119" width="222" height="65" rx="27" fill="#0f4434" stroke="#48ee99" />
          <rect x="51" y="66" width="198" height="168" rx="72" fill="url(#entity-shell)" stroke="#7fffd0" />
          <rect x="55" y="92" width="177" height="111" rx="49" fill="#061515" stroke="#3faa81" strokeWidth="3" />
          <g stroke="#6effad" strokeLinecap="round">
            <path d="M101 131v24m75-24v24" strokeWidth="14" />
            <path d="M128 165q10 8 21 0" strokeWidth="4" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export default function DigitalEntity({ fa }: { fa: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Theme and keyboard navigation also need to work on a direct link
    // past this section. The renderer handles its own warmup and visibility.
    return initDigitalEntity(root);
  }, []);

  return (
    <div ref={rootRef} className="digital-entity">
      <div className="page" id="top">
        <header className="topbar">
          <a className="logo" href="#top" aria-label={fa ? "طاها زلفی، خانه" : "Taha Zolfi - home"}>
            <svg viewBox="0 0 60 32" fill="currentColor" aria-hidden="true">
              <path d="M1 3h25v6h-9v20h-7V9H1zM29 3h23v5L37.5 23H52v6H28v-5L42.5 9H29z" />
              <path d="M54 23h6v6h-6z" fill="var(--accent)" />
            </svg>
          </a>
          <nav className="nav" id="nav" aria-label={fa ? "منوی اصلی" : "Primary"}>
            <a className="nav__link is-active" href="#top" aria-current="location">{fa ? "درباره من" : "About"}</a>
            <a className="nav__link" href="#projects">{fa ? "پروژه‌ها" : "Projects"}</a>
            <a className="nav__link" href="#skills">{fa ? "مهارت‌ها" : "Skills"}</a>
            <a className="nav__link" href="#journey">{fa ? "مسیر من" : "Journey"}</a>
            <a className="nav__link" href="#journal">{fa ? "وبلاگ" : "Journal"}</a>
            <a className="nav__link" href="#contact">{fa ? "تماس" : "Contact"}</a>
            <span className="nav__ind" id="navInd" aria-hidden="true" />
          </nav>
          <div className="topbar__right">
            <LanguageLink fa={fa} path="/#top" />
            <a className="btn" href={`mailto:${site.email}`}><span>{fa ? "در تماس باشیم" : "Let's talk"}</span><svg className="sico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
            <button className="icon-btn" id="themeBtn" aria-label={fa ? "تغییر به حالت روشن" : "Switch to light theme"}><svg className="sico icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg><svg className="sico icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg></button>
            <button className="icon-btn burger" id="burger" aria-label={fa ? "باز کردن منو" : "Open menu"} aria-expanded="false" aria-controls="nav"><svg className="sico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
          </div>
        </header>

        <section className="hero" aria-labelledby="entity-name">
          <div className="hero__copy">
            <p className="eyebrow">
              <svg className="sico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 7-5 5 5 5M18 7l5 5-5 5M14 4l-4 16" /></svg>
              {fa ? "توسعه‌دهنده فول‌استک" : "Full-stack developer"}
            </p>
            <h1 className="title" id="entity-name" data-cat-perch="off">{fa ? "طاها زلفی" : "Taha Zolfi"}<span aria-hidden="true" /></h1>
            <p className="lede">{fa ? "محصولات تحت وب طراحی می‌کنم و می‌سازم. تجربه‌ام در طراحی گرافیک هنوز روی کارم اثر می‌گذارد، به‌خصوص وقتی باید یک فرایند پیچیده را در چند قدم ساده جا بدهم." : "I design and build web applications. My background in graphic design shapes how I approach development, especially when a complex task needs to feel simple."}</p>

            <div className="hero__links">
              <a className="btn project-link" data-cat-perch="off" href="#projects">
                {fa ? "دیدن پروژه‌ها" : "View projects"}
                <svg className="sico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-7-7 7 7 7-7" /></svg>
              </a>
              <aside className="rail" aria-label={fa ? "شبکه‌های اجتماعی" : "Social links"}>
                <a href="https://github.com/Taha-Zolfi" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i className="ico" style={{ ["--u" as string]: "url(/icons/github.svg)" }} aria-hidden="true" /></a>
                <a href="https://linkedin.com/in/tahazolfi" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg className="bico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM2.9 21h4.15V9.5H2.9V21Zm6.77 0h4.15v-6.2c0-1.63.31-3.2 2.33-3.2 1.99 0 2.02 1.86 2.02 3.3V21H22.3v-6.94c0-3.6-.78-6.36-4.98-6.36-2.02 0-3.38 1.11-3.93 2.16h-.06V9.5H9.67V21Z" /></svg></a>
                <a href={`mailto:${site.email}`} aria-label={fa ? "ایمیل" : "Email"}><svg className="sico" style={{ width: 19, height: 19 }} viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.6 7 8.4 5.6L20.4 7" /></svg></a>
                <a href="https://t.me/tahazolfi" target="_blank" rel="noopener noreferrer" aria-label="Telegram"><i className="ico" style={{ ["--u" as string]: "url(/icons/telegram.svg)" }} aria-hidden="true" /></a>
                <a href="https://instagram.com/tahazolfi" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="ico" style={{ ["--u" as string]: "url(/icons/instagram.svg)" }} aria-hidden="true" /></a>
              </aside>
            </div>
            <ul className="stats">
              <li><b>{fa ? "ایران" : "Iran"}</b><span>{fa ? "متولد ۲۰۰۷" : "Born in 2007"}</span></li>
              <li><b>{fa ? "طراحی گرافیک" : "Graphic design"}</b><span>{fa ? "شروع مسیرم" : "Where I started"}</span></li>
              <li><b>{fa ? "ابزارهای AI" : "AI tools"}</b><span>{fa ? "در توسعهٔ نرم‌افزار" : "In my workflow"}</span></li>
            </ul>
          </div>
          <Portrait />
        </section>

        <section className="stack" id="skills" aria-label={fa ? "فناوری‌هایی که استفاده می‌کنم" : "Technologies I work with"}>
          <p className="stack__label">{fa ? "با این‌ها کار می‌کنم" : "I work with"}</p>
          <ul className="stack__list">
            {[["nextdotjs", "Next.js"], ["react", "React"], ["typescript", "TypeScript"], ["nodedotjs", "Node.js"], ["postgresql", "PostgreSQL"], ["python", "Python"], ["django", "Django"]].map(([icon, label]) => <li key={label}><i className="ico" style={{ ["--u" as string]: `url(/icons/${icon}.svg)` }} /><span>{label}</span></li>)}
            <li><i className="ico" style={{ ["--u" as string]: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23000' d='M2 5.6H14V2.8L21 7l-7 4.2V8.4H2Z'/%3E%3Cpath fill='%23000' d='M22 15.6H10v-2.8L3 17l7 4.2V18.4h12Z'/%3E%3C/svg%3E")` }} /><span>WebSocket</span></li>
            {[ ["tailwindcss", "Tailwind"], ["git", "Git"], ["linux", "Linux"]].map(([icon, label]) => <li key={label}><i className="ico" style={{ ["--u" as string]: `url(/icons/${icon}.svg)` }} /><span>{label}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
