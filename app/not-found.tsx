import { site } from "@/lib/blog/config";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata = {
  title: "صفحه پیدا نشد | Not found",
  metadataBase: new URL(site.url),
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main lang="fa" dir="rtl" className={fontVariables}
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
        fontFamily: "var(--font-yekan), sans-serif",
        background: "#010403",
        boxSizing: "border-box",
        color: "#eafff2",
      }}
    >
      <div>
        <p
          style={{
            fontFamily: "inherit",
            fontSize: "0.68rem",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#2bff70",
          }}
        >
          404
        </p>
        <h1 style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", margin: "1rem 0" }}>
          صفحه پیدا نشد
        </h1>
        <p style={{ color: "rgba(234,255,242,0.6)", marginBottom: "2rem" }}>
          <span lang="en" dir="ltr">This page could not be found.</span>
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a
            href="/"
            style={{
              padding: "0.75rem 1.25rem",
              borderRadius: 999,
              background: "#2bff70",
              color: "#010403",
              fontFamily: "inherit",
              fontSize: "0.7rem",
              letterSpacing: "normal",
              textTransform: "uppercase",
            }}
          >
            خانه
          </a>
          <a
            href="/en/" lang="en"
            style={{
              padding: "0.75rem 1.25rem",
              borderRadius: 999,
              border: "1px solid rgba(234,255,242,0.2)",
              fontFamily: "inherit",
              fontSize: "0.7rem",
              letterSpacing: "normal",
              textTransform: "uppercase",
            }}
          >
            Home
          </a>
        </div>
      </div>
    </main>
  );
}
