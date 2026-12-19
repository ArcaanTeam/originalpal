import { asc, eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { storefrontPromotions } from "@/lib/infrastructure/persistence/drizzle/schema";

export function listStorefrontBanners() {
  return getDb()
    .select()
    .from(storefrontPromotions)
    .orderBy(asc(storefrontPromotions.position), asc(storefrontPromotions.id));
}

export async function saveStorefrontBanner(
  id: string | null,
  fields: Omit<typeof storefrontPromotions.$inferInsert, "id">,
) {
  if (id) {
    const [row] = await getDb()
      .update(storefrontPromotions)
      .set(fields)
      .where(eq(storefrontPromotions.id, id))
      .returning({ id: storefrontPromotions.id });
    return Boolean(row);
  }
  await getDb().insert(storefrontPromotions).values(fields);
  return true;
}

export async function deleteStorefrontBanner(id: string) {
  await getDb()
    .delete(storefrontPromotions)
    .where(eq(storefrontPromotions.id, id));
}
