import { Article, articleMetadata } from "@/components/blog/Article";
import { getAllPosts } from "@/lib/blog/posts";

type Props = { params: Promise<{ slug: string }> };
const fa = false;

export function generateStaticParams() {
  return getAllPosts(fa).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).slug, fa);
}

export default async function Page({ params }: Props) {
  return <Article fa={fa} slug={(await params).slug} />;
}
