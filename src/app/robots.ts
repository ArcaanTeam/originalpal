import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getServerEnv } from "@/lib/infrastructure/env";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
      ...(origin && {
        allow: [
          "/store$",
          "/store/products$",
          "/store/categories$",
          "/store/product/",
          "/store/category/",
          "/_next/static/",
          "/_next/image",
        ],
      }),
    },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
