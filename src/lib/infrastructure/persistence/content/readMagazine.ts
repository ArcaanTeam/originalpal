import { and, asc, desc, eq, exists, inArray, sql } from "drizzle-orm";
import "server-only";
import type {
  MagazineArticle,
  MagazineArticleSummary,
  MagazineFilters,
  MagazineTopic,
  MagazineTopicKind,
} from "@/lib/application/port/magazine";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  magazinePostProducts,
  magazinePosts,
  magazinePostTopics,
  magazineTopics,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";

const summary = {
  slug: magazinePosts.slug,
  title: magazinePosts.title,
  excerpt: magazinePosts.excerpt,
  author: magazinePosts.author,
  publishAt: magazinePosts.publishAt,
};
const publicPost = and(
  inArray(magazinePosts.status, ["published", "scheduled"]),
  sql`${magazinePosts.publishAt} <= CURRENT_TIMESTAMP`,
);

function articleTopic(db: DbExecutor, kind: MagazineTopicKind, slug?: string) {
  if (!slug) return undefined;
  return exists(
    db
      .select({ match: sql`1` })
      .from(magazinePostTopics)
      .innerJoin(
        magazineTopics,
        eq(magazineTopics.id, magazinePostTopics.topicId),
      )
      .where(
        and(
          eq(magazinePostTopics.postId, magazinePosts.id),
          eq(magazineTopics.kind, kind),
          eq(magazineTopics.slug, slug),
        ),
      ),
  );
}

export function listPublicMagazineTopics(
  db: DbExecutor,
  articleId?: string,
): Promise<MagazineTopic[]> {
  return db
    .selectDistinct({
      kind: magazineTopics.kind,
      slug: magazineTopics.slug,
      name: magazineTopics.name,
    })
    .from(magazineTopics)
    .innerJoin(
      magazinePostTopics,
      eq(magazinePostTopics.topicId, magazineTopics.id),
    )
    .innerJoin(magazinePosts, eq(magazinePosts.id, magazinePostTopics.postId))
    .where(
      and(publicPost, articleId ? eq(magazinePosts.id, articleId) : undefined),
    )
    .orderBy(
      asc(magazineTopics.kind),
      asc(magazineTopics.name),
      asc(magazineTopics.slug),
    );
}

export function listPublishedMagazine(
  db: DbExecutor,
  filters: MagazineFilters = {},
  limit?: number,
): Promise<MagazineArticleSummary[]> {
  const query = db
    .select(summary)
    .from(magazinePosts)
    .where(
      and(
        publicPost,
        articleTopic(db, "category", filters.category),
        articleTopic(db, "tag", filters.tag),
      ),
    )
    .orderBy(desc(magazinePosts.publishAt), desc(magazinePosts.id));
  return limit === undefined ? query : query.limit(limit);
}

export async function readPublishedMagazineArticle(
  db: DbExecutor,
  slug: string,
): Promise<MagazineArticle | null> {
  const [article] = await db
    .select({ ...summary, id: magazinePosts.id, body: magazinePosts.body })
    .from(magazinePosts)
    .where(and(eq(magazinePosts.slug, slug), publicPost));
  return article ?? null;
}

export function listMagazineProducts(db: DbExecutor, id: string) {
  return db
    .select({ slug: products.slug, name: products.name })
    .from(magazinePostProducts)
    .innerJoin(products, eq(products.id, magazinePostProducts.productId))
    .where(
      and(
        eq(magazinePostProducts.postId, id),
        eq(products.status, "Published"),
      ),
    )
    .orderBy(asc(magazinePostProducts.position), asc(products.id));
}
