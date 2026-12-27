import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { ArticleView, buildArticleMetadata } from "@/components/ArticleView";

// Admin-only draft preview. This is the sole dynamic article
// entry point; it replaces the old /articles/[slug]?preview=1
// flow, whose searchParams + cookie read forced every public
// article to render dynamically with no-store caching.
export const dynamic = "force-dynamic";

interface PreviewPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PreviewPageProps): Promise<Metadata> {
  const { slug } = await params;
  const metadata = await buildArticleMetadata(slug, true);
  return { ...metadata, robots: { index: false, follow: false } };
}

export default async function ArticlePreviewPage({
  params,
}: PreviewPageProps) {
  if (!(await isAdminAuthenticated())) {
    notFound();
  }
  const { slug } = await params;
  return <ArticleView slug={slug} isPreview />;
}
