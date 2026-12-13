import type { PostLink } from "@/lib/blog/types";

export function CoverArt({ cover, priority = false, sizes }: {
  cover: PostLink["cover"];
  priority?: boolean;
  sizes: string;
}) {
  return (
    <img src={cover.src} srcSet={`${cover.small} 480w, ${cover.src} 1280w`}
      sizes={sizes} width={1280} height={720} alt={cover.alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
  );
}
