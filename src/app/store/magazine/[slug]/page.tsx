import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import {
  getPublicArticle,
  StoreMagazineArticlePage,
} from "@/lib/presentation/ui/features/content/StoreMagazinePages";

type Props = ComponentProps<typeof StoreMagazineArticlePage>;
const labels = getDictionary().magazine;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicArticle(slug);
  return article
    ? { title: article.title, description: article.excerpt }
    : { robots: { index: false } };
}

export default function StoreMagazineArticleRoute(props: Props) {
  return (
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <StoreMagazineArticlePage {...props} />
    </Suspense>
  );
}
