import type { MetadataRoute } from "next";
import type { Product } from "@/lib/domain/entity/product";

export const storeSitemapPages = [
  "/store",
  "/store/products",
  "/store/categories",
  "/store/faq",
  "/store/magazine",
];

export function buildStoreSitemap(
  origin: string,
  products: readonly Pick<Product, "slug" | "status" | "updatedAt">[],
  categories: readonly { slug: string }[],
  excludedSlugs: ReadonlySet<string> = new Set(),
  articles: readonly { slug: string; publishAt: Date | null }[] = [],
  contentPages: readonly { slug: string; updatedAt: Date }[] = [],
): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, origin).href;
  return [
    ...storeSitemapPages.map((path) => ({ url: url(path) })),
    ...categories.map(({ slug }) => ({
      url: url(`/store/category/${encodeURIComponent(slug)}`),
    })),
    ...articles.map(({ slug, publishAt }) => ({
      url: url(`/store/magazine/${encodeURIComponent(slug)}`),
      lastModified: publishAt ?? undefined,
    })),
    ...contentPages.map(({ slug, updatedAt }) => ({
      url: url(`/store/pages/${encodeURIComponent(slug)}`),
      lastModified: updatedAt,
    })),
    ...products
      .filter(
        ({ status, slug }) =>
          status === "Published" && !excludedSlugs.has(slug),
      )
      .map(({ slug, updatedAt }) => ({
        url: url(`/store/product/${encodeURIComponent(slug)}`),
        lastModified: updatedAt,
      })),
  ];
}
