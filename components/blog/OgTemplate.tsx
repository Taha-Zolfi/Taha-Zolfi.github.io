/**
 * Shared layout for generated OpenGraph images.
 *
 * Satori only supports a subset of CSS: every element with more than one
 * child needs an explicit `display: flex`, and there is no inheritance of
 * layout. That constraint is why this looks more verbose than it should.
 */
export function OgTemplate({
  eyebrow,
  title,
  meta,
  brand = "Taha Zolfi",
  size = "lg",
}: {
  eyebrow: string;
  title: string;
  meta: string;
  brand?: string;
  size?: "lg" | "md";
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 76px",
        backgroundColor: "#010403",
        backgroundImage:
          "radial-gradient(900px 420px at 8% -10%, rgba(43,255,112,0.18), transparent 60%)",
        color: "#eafff2",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              backgroundColor: "#2bff70",
              marginRight: 16,
            }}
          />
          <div
            style={{
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "rgba(43,255,112,0.95)",
            }}
          >
            {eyebrow}
          </div>
        </div>
        <div
          style={{
            fontSize: 20,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "rgba(234,255,242,0.4)",
          }}
        >
          {brand}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: size === "lg" ? 68 : 58,
          fontWeight: 600,
          lineHeight: 1.06,
          letterSpacing: "-0.03em",
          maxWidth: 1000,
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(234,255,242,0.14)",
          paddingTop: 28,
          fontSize: 24,
          letterSpacing: 1,
          color: "rgba(234,255,242,0.62)",
        }}
      >
        <div style={{ display: "flex" }}>{meta}</div>
        <div style={{ display: "flex", color: "#2bff70" }}>taha-zolfi.github.io</div>
      </div>
    </div>
  );
}
