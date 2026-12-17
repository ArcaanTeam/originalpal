import { connection } from "next/server";
import { getServerEnv } from "@/lib/infrastructure/env";
import { storeMetadata } from "@/lib/presentation/seo/storeMetadata";

export async function publicMetadata(
  path: string,
  details: { title: string; description: string },
  type: "article" | "website" = "website",
) {
  await connection();
  return storeMetadata(getServerEnv().STOREFRONT_ORIGIN, path, details, type);
}
