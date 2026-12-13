import { BlogShell } from "@/components/blog/BlogShell";

/**
 * Blog routes only need the shared chrome — the Person and WebSite nodes
 * that every route depends on are declared once in the root layout.
 */
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <BlogShell fa>{children}</BlogShell>;
}
