import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache, Suspense, type ReactNode } from "react";
import type { MagazineFilters } from "@/lib/application/port/magazine";
import {
  findStoreArticle,
  readStoreMagazine,
  readStoreMagazineProducts,
  readStoreMagazineTopics,
} from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import ShareStoreLink from "@/lib/presentation/ui/features/commerce/ShareStoreLink";
import StoreBrowseFooter from "@/lib/presentation/ui/features/commerce/StoreBrowseFooter";
import StoreMagazineArticleUI from "./StoreMagazineArticleUI";
import StoreMagazineUI from "./StoreMagazineUI";
import { toMagazineView } from "./toMagazineView";

export type MagazineSearchParams = Promise<{
  category?: string | string[];
  tag?: string | string[];
}>;

function topicSlug(value: string | string[] | undefined) {
  const slug = Array.isArray(value) ? value[0] : value;
  return slug && slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ? slug
    : undefined;
}

export async function StoreMagazinePage({
  searchParams,
  newsletter,
}: {
  searchParams: MagazineSearchParams;
  newsletter?: ReactNode;
}) {
  await connection();
  const labels = getDictionary();
  const query = await searchParams;
  const selection: MagazineFilters = {
    category: topicSlug(query.category),
    tag: topicSlug(query.tag),
  };
  const [articles, taxonomy] = await Promise.all([
    readStoreMagazine(selection),
    readStoreMagazineTopics(),
  ]);
  return (
    <>
      <StoreMagazineUI
        articles={articles.map(toMagazineView)}
        taxonomy={taxonomy}
        selection={selection}
        filterLabels={{
          category: labels.magazine.category,
          tag: labels.magazine.tag,
          all: labels.magazine.all,
          clear: labels.magazine.clear,
          apply: labels.store.applyFilters,
        }}
        translations={{
          ...labels.magazine,
          empty:
            selection.category || selection.tag
              ? labels.magazine.noMatches
              : labels.magazine.empty,
          back: labels.store.backToStore,
        }}
      />
      <Suspense>
        <StoreBrowseFooter newsletter={newsletter} />
      </Suspense>
    </>
  );
}

export const getPublicArticle = cache(async (slug: string) => {
  await connection();
  if (!slug || slug.length > 160) return null;
  return findStoreArticle(slug);
});

export async function StoreMagazineArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublicArticle(slug);
  if (!article) notFound();
  const [products, topics] = await Promise.all([
    readStoreMagazineProducts(article.id),
    readStoreMagazineTopics(article.id),
  ]);
  const category = topics.find(({ kind }) => kind === "category")?.slug;
  const related = (await readStoreMagazine({ category }, 4)).filter(
    ({ slug }) => slug !== article.slug,
  );
  const relatedArticles =
    related.length || !category
      ? related
      : (await readStoreMagazine({}, 4)).filter(
          ({ slug }) => slug !== article.slug,
        );
  return (
    <>
      <StoreMagazineArticleUI
        article={toMagazineView(article)}
        body={article.body}
        related={relatedArticles.slice(0, 3).map(toMagazineView)}
        sharing={
          <ShareStoreLink
            href={`/store/magazine/${encodeURIComponent(article.slug)}`}
            actionLabel="اشتراک‌گذاری مقاله"
            copiedLabel="پیوند مقاله کپی شد."
            copyLabel="پیوند مقاله"
          />
        }
        topics={topics}
        products={products.map((product) => ({
          name: product.name,
          href: `/store/product/${encodeURIComponent(product.slug)}`,
        }))}
        translations={getDictionary().magazine}
      />
      <Suspense>
        <StoreBrowseFooter />
      </Suspense>
    </>
  );
}
