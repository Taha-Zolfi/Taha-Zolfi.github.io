import type { CSSProperties } from "react";

type Cover = { from: string; to: string; glyph: string };

/**
 * Generated cover art. No image files, no request, no layout shift —
 * the gradient and the oversized index numeral are pure CSS, and the
 * whole thing is decorative, so it is hidden from assistive tech.
 */
export function CoverArt({
  cover,
  className = "",
  label,
}: {
  cover: Cover;
  className?: string;
  label?: string;
}) {
  const style = { "--cover-from": cover.from, "--cover-to": cover.to } as CSSProperties;
  return (
    <div className={`cover ${className}`.trim()} style={style} aria-hidden="true">
      <span className="cover__grid" />
      <span className="cover__orbit" />
      <span className="cover__glyph">{cover.glyph}</span>
      {label ? <span className="cover__tag">{label}</span> : null}
    </div>
  );
}
