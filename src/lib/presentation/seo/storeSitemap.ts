import type { MetadataRoute } from "next";
import type { Product } from "@/lib/domain/entity/product";

export function buildStoreSitemap(
  origin: string,
  products: readonly Pick<Product, "slug" | "status" | "updatedAt">[],
  categories: readonly { slug: string }[],
  excludedSlugs: ReadonlySet<string> = new Set(),
): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, origin).href;
  const pages = ["/store", "/store/products", "/store/categories"];
  return [
    ...pages.map((path) => ({ url: url(path) })),
    ...categories.map(({ slug }) => ({
      url: url(`/store/category/${encodeURIComponent(slug)}`),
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
