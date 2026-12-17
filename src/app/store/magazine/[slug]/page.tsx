import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import {
  getPublicArticle,
  StoreMagazineArticlePage,
} from "@/lib/presentation/ui/features/content/StoreMagazinePages";
import { publicMetadata } from "@/app/store/publicMetadata";

type Props = ComponentProps<typeof StoreMagazineArticlePage>;
const labels = getDictionary().magazine;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicArticle(slug);
  return article
    ? publicMetadata(
        `/store/magazine/${encodeURIComponent(article.slug)}`,
        { title: article.title, description: article.excerpt || article.title },
        "article",
      )
    : { robots: { index: false } };
}

export default function StoreMagazineArticleRoute(props: Props) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <StoreMagazineArticlePage {...props} />
    </Suspense>
  );
}
