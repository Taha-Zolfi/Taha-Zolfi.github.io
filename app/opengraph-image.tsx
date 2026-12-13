import { ImageResponse } from "next/og";

import { OgTemplate } from "@/components/blog/OgTemplate";
import { site } from "@/lib/blog/config";

export const alt = `${site.name} — Full-Stack Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default function Image() {
  return new ImageResponse(
    <OgTemplate
      eyebrow="Portfolio"
      title="Fast, scalable digital products"
      meta="React · Next.js · TypeScript · WebGL"
    />,
    size
  );
}
export const dynamic = "force-static";

