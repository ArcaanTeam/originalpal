import { storeSitemapPages } from "./storeSitemap";

export function buildStoreRobots(
  origin: string | undefined,
  isPreview: boolean,
) {
  const userAgent = "*";
  if (!origin || isPreview) {
    return { rules: { userAgent, disallow: "/" } };
  }

  return {
    rules: {
      userAgent,
      disallow: ["/", "/store/product/*/review"],
      allow: [
        ...storeSitemapPages.map((page) => page + "$"),
        "/store/product/",
        "/store/category/",
        "/store/magazine/",
        "/store/pages/",
        "/_next/static/",
        "/_next/image",
        "/api/store/catalog-media/",
        "/preview-products/",
      ],
    },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}
