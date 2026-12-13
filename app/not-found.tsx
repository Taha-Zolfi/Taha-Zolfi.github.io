import Link from "next/link";

export const metadata = {
  title: "Not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
        fontFamily: "var(--font-body)",
        color: "#eafff2",
      }}
    >
      <div>
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#2bff70",
          }}
        >
          404
        </p>
        <h1 style={{ fontFamily: "var(--font-hero)", fontSize: "clamp(2.5rem, 8vw, 5rem)", margin: "1rem 0" }}>
          Nothing here
        </h1>
        <p style={{ color: "rgba(234,255,242,0.6)", marginBottom: "2rem" }}>
          The page you asked for does not exist. The journal probably has what you were after.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href="/"
            style={{
              padding: "0.75rem 1.25rem",
              borderRadius: 999,
              background: "#2bff70",
              color: "#010403",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            Home
          </Link>
          <Link
            href="/blog"
            style={{
              padding: "0.75rem 1.25rem",
              borderRadius: 999,
              border: "1px solid rgba(234,255,242,0.2)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            Journal
          </Link>
        </div>
      </div>
    </main>
  );
}
