import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getServerEnv } from "@/lib/infrastructure/env";
import { buildStoreRobots } from "@/lib/presentation/seo/storeRobots";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  return buildStoreRobots(
    getServerEnv().STOREFRONT_ORIGIN,
    process.env.RUN_PREVIEW_SEED === "true",
  );
}
