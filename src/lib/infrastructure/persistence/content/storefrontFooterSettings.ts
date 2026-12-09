import { eq } from "drizzle-orm";
import "server-only";
import type { StorefrontFooter } from "@/lib/domain/content/storefrontFooter";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { storefrontFooterSettings } from "@/lib/infrastructure/persistence/drizzle/schema";

const key = "storefront";

export async function readFooterSettings() {
  const [settings] = await getDb()
    .select({ content: storefrontFooterSettings.content })
    .from(storefrontFooterSettings)
    .where(eq(storefrontFooterSettings.key, key));
  return settings?.content ?? null;
}

export async function saveFooterSettings(content: StorefrontFooter) {
  await getDb()
    .insert(storefrontFooterSettings)
    .values({ key, content })
    .onConflictDoUpdate({
      target: storefrontFooterSettings.key,
      set: { content },
    });
}
