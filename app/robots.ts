import type { MetadataRoute } from "next";

import { absoluteUrl, site } from "@/lib/blog/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Nothing to hide yet; the route is reserved for when the
        // authoring API lands so it never gets indexed by accident.
        disallow: ["/api/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
export const dynamic = "force-static";
