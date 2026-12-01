import { and, asc, eq, sql } from "drizzle-orm";
import "server-only";
import type { PublicStorefrontPage } from "@/lib/application/port/storefrontPage";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { storefrontPages as pages } from "@/lib/infrastructure/persistence/drizzle/schema";

const published = sql`${pages.publishedAt} <= CURRENT_TIMESTAMP`;

export async function readPublicStorefrontPage(
  db: DbExecutor,
  slug: string,
): Promise<PublicStorefrontPage | null> {
  const [page] = await db
    .select({
      slug: pages.slug,
      title: pages.title,
      body: pages.body,
      seoTitle: pages.seoTitle,
      seoDescription: pages.seoDescription,
      noindex: pages.noindex,
      updatedAt: pages.updatedAt,
    })
    .from(pages)
    .where(and(published, eq(pages.slug, slug)));
  return page ?? null;
}

export function listStorefrontFooterPages(db: DbExecutor) {
  return db
    .select({ title: pages.title, slug: pages.slug })
    .from(pages)
    .where(and(published, eq(pages.showInFooter, true)))
    .orderBy(asc(pages.footerPosition), asc(pages.id));
}

export function listIndexableStorefrontPages(db: DbExecutor) {
  return db
    .select({ slug: pages.slug, updatedAt: pages.updatedAt })
    .from(pages)
    .where(and(published, eq(pages.noindex, false)))
    .orderBy(asc(pages.slug));
}
