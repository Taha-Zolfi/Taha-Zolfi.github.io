import { ImageResponse } from "next/og";

import { OgTemplate } from "@/components/blog/OgTemplate";
import { blog, site } from "@/lib/blog/config";
import { getAllPosts } from "@/lib/blog/posts";

export const alt = `${site.name} — ${blog.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default function Image() {
  const count = getAllPosts().length;
  return new ImageResponse(
    <OgTemplate
      eyebrow="Journal"
      title={blog.headline}
      meta={`${count} article${count === 1 ? "" : "s"} on performance and WebGL`}
    />,
    size
  );
}
export const dynamic = "force-static";

