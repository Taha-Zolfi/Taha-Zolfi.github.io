import { ImageResponse } from "next/og";

import { OgTemplate } from "@/components/blog/OgTemplate";
import { formatDate } from "@/lib/blog/format";
import { getPost, getPostSlugs } from "@/lib/blog/posts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return new ImageResponse(
      <OgTemplate eyebrow="Journal" title="Article not found" meta="Taha Zolfi" />,
      size
    );
  }

  return new ImageResponse(
    <OgTemplate
      eyebrow={post.category}
      title={post.title}
      meta={`${formatDate(post.date)} · ${post.readingMinutes} min read`}
    />,
    size
  );
}
export const dynamic = "force-static";

