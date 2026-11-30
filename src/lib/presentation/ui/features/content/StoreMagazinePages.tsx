import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type {
  MagazineArticleSummary,
  MagazineFilters,
} from "@/lib/application/port/magazine";
import {
  findStoreArticle,
  readStoreBuyingGuides,
  readStoreMagazine,
  readStoreMagazineProducts,
  readStoreMagazineTopics,
} from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import StoreMagazineArticleUI from "./StoreMagazineArticleUI";
import StoreMagazineRailUI from "./StoreMagazineRailUI";
import StoreMagazineUI from "./StoreMagazineUI";

function toView(article: MagazineArticleSummary) {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    author: article.author,
    date: article.publishAt
      ? faDateTimeFormatter.format(article.publishAt)
      : "",
  };
}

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
}: {
  searchParams: MagazineSearchParams;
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
    <StoreMagazineUI
      articles={articles.map(toView)}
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
  );
}

export async function StoreMagazineRail() {
  const labels = getDictionary().magazine;
  const guides = await readStoreBuyingGuides();
  return (
    <StoreMagazineRailUI
      articles={guides.map(toView)}
      translations={{ title: labels.buyingGuides, all: labels.allArticles }}
    />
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
  return (
    <StoreMagazineArticleUI
      article={toView(article)}
      body={article.body}
      topics={topics}
      products={products.map((product) => ({
        name: product.name,
        href: `/store/product/${encodeURIComponent(product.slug)}`,
      }))}
      translations={getDictionary().magazine}
    />
  );
}
