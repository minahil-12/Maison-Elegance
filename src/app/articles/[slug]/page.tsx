import type { Metadata } from "next";
import { getPublishedArticles } from "@/lib/cms/store";
import { ArticleView, buildArticleMetadata } from "@/components/ArticleView";

// Articles are static content: prerender every published article
// and revalidate hourly, exactly like categories. The future-date
// guard lives in getPublishedArticles(), so a scheduled article
// only enters generateStaticParams once its date has passed and a
// revalidation/deploy picks it up. Admin preview moved to
// /preview/articles/[slug] so this route never reads
// searchParams or cookies (which forced dynamic rendering).
export const revalidate = 3600;

export function generateStaticParams() {
  return getPublishedArticles().map((article) => ({ slug: article.slug }));
}

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildArticleMetadata(slug, false);
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  return <ArticleView slug={slug} isPreview={false} />;
}
