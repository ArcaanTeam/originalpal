import type { MetadataRoute } from "next";
import { connection } from "next/server";
import {
  listCategories,
  listProducts,
  readStoreMagazine,
  readStorefrontSitemapPages,
} from "@/lib/infrastructure/container";
import { getServerEnv } from "@/lib/infrastructure/env";
import { listNoindexProductSlugs } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import { buildStoreSitemap } from "@/lib/presentation/seo/storeSitemap";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  if (!origin) return [];
  const [products, categories, excluded, articles, contentPages] =
    await Promise.all([
      listProducts(),
      listCategories(),
      listNoindexProductSlugs(),
      readStoreMagazine(),
      readStorefrontSitemapPages(),
    ]);
  return buildStoreSitemap(
    origin,
    products,
    categories,
    excluded,
    articles,
    contentPages,
  );
}
