import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import "server-only";
import type {
  StoreCatalogPageResult,
  StoreCatalogQuery,
  StoreSpecificationFilter,
} from "@/lib/application/port/store-catalog";
import { productSearchTerms } from "@/lib/application/usecase/product/searchPublishedProducts";
import { categoryMembership } from "@/lib/infrastructure/persistence/category/drizzleCategoryRepository";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  brands,
  orderLines,
  orders,
  productBrands,
  productDiscounts,
  products,
  productSeo,
  productSpecifications,
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { productRecordToDomain } from "./mapper";

// Match the checkout's integer percentage rounding and discount cap.
const price = sql<number>`(${products.priceToman} - least(
  ${products.priceToman},
  coalesce(${productDiscounts.maxDiscountToman}, ${products.priceToman}),
  case ${productDiscounts.mode}
    when 'percent' then trunc(${products.priceToman}::numeric * ${productDiscounts.value} / 100)
    else coalesce(${productDiscounts.value}, 0)
  end
))`.mapWith(Number);
const available = sql<boolean>`exists (
  select 1
  from ${productVariants}
  join ${stockItems} on ${stockItems.variantId} = ${productVariants.id}
  where ${productVariants.productId} = ${products.id}
    and ${stockItems.onHand} > ${stockItems.reserved}
)`;
// Rank products by purchased units across variants, excluding uncompleted payments.
const soldUnits = sql`coalesce((
  select sum(${orderLines.quantity})
  from ${orderLines}
  join ${orders} on ${orders.id} = ${orderLines.orderId}
  join ${productVariants} on ${productVariants.id} = ${orderLines.variantId}
  where ${productVariants.productId} = ${products.id}
    and ${orders.status} in ('paid', 'processing', 'shipped', 'delivered')
), 0)`;
const searchable = sql`translate(
  lower(normalize(concat_ws(' ', ${products.name}, ${products.description}, ${products.sku}, ${brands.slug}, ${brands.name}, (
    select concat_ws(' ', ${productSeo.synonyms}, ${productSeo.tags})
    from ${productSeo}
    where ${productSeo.productId} = ${products.id}
  )), NFKC)),
  ${"يىك۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩\u200c"}, ${"ییک01234567890123456789 "}
)`;

const activeDiscount = and(
  eq(productDiscounts.productId, products.id),
  or(
    isNull(productDiscounts.startsAt),
    sql`${productDiscounts.startsAt} <= CURRENT_TIMESTAMP`,
  ),
  or(
    isNull(productDiscounts.endsAt),
    sql`${productDiscounts.endsAt} > CURRENT_TIMESTAMP`,
  ),
);

export async function readStoreCatalog(
  db: DbExecutor,
  query: StoreCatalogQuery,
): Promise<StoreCatalogPageResult> {
  const predicate = and(
    publishedSearch(query, db),
    query.bestSellersOnly ? sql`${soldUnits} > 0` : undefined,
    query.brands?.length
      ? inArray(productBrands.brandSlug, query.brands)
      : undefined,
    ...(query.specifications ?? []).map((filter) =>
      exists(
        db
          .select({ match: sql`1` })
          .from(productSpecifications)
          .where(
            and(
              eq(productSpecifications.productId, products.id),
              eq(productSpecifications.filterable, true),
              matchingSpecification(filter),
            ),
          ),
      ),
    ),
    query.stockOnly ? available : undefined,
    query.maxPrice === undefined
      ? undefined
      : sql`${price} <= ${query.maxPrice}`,
  );
  const [{ total, nextDealEnd }] = await db
    .select({
      total: count(),
      nextDealEnd: query.dealsOnly
        ? sql<Date | null>`min(${productDiscounts.endsAt})`.mapWith(
            productDiscounts.endsAt,
          )
        : sql<null>`null`,
    })
    .from(products)
    .leftJoin(productBrands, eq(productBrands.productId, products.id))
    .leftJoin(brands, eq(brands.slug, productBrands.brandSlug))
    .leftJoin(productDiscounts, activeDiscount)
    .where(predicate);
  const pageCount = Math.ceil(total / query.pageSize);
  const page = Math.min(query.page, Math.max(1, pageCount));
  if (!total) return { items: [], page, pageCount, total };

  const requestedOrder =
    query.sort === "best-selling"
      ? desc(soldUnits)
      : query.sort === "price-desc"
        ? desc(price)
        : query.sort === "price-asc"
          ? asc(price)
          : undefined;
  const catalogOrder = [asc(products.createdAt), asc(products.id)];
  const rows = await db
    .select({ product: products, priceToman: price, available })
    .from(products)
    .leftJoin(productBrands, eq(productBrands.productId, products.id))
    .leftJoin(brands, eq(brands.slug, productBrands.brandSlug))
    .leftJoin(productDiscounts, activeDiscount)
    .where(predicate)
    .orderBy(
      ...(requestedOrder ? [requestedOrder, ...catalogOrder] : catalogOrder),
    )
    .offset((page - 1) * query.pageSize)
    .limit(query.pageSize);
  return {
    items: rows.map(({ product, ...row }) => ({
      ...row,
      product: productRecordToDomain(product),
    })),
    page,
    pageCount,
    total,
    ...(nextDealEnd && {
      nextDeal: {
        endsAt: nextDealEnd,
        remainingMs: Math.max(0, nextDealEnd.getTime() - Date.now()),
      },
    }),
  };
}

function publishedSearch(
  query: Pick<StoreCatalogQuery, "term" | "categoryPath" | "dealsOnly">,
  db: DbExecutor,
) {
  return and(
    eq(products.status, "Published"),
    query.dealsOnly ? sql`${price} < ${products.priceToman}` : undefined,
    query.categoryPath ? categoryMembership(db, query.categoryPath) : undefined,
    ...productSearchTerms(query.term).map(
      (term) => sql`strpos(${searchable}, ${term}) > 0`,
    ),
  );
}

export function readStoreBrandOptions(
  db: DbExecutor,
  query: Pick<
    StoreCatalogQuery,
    "term" | "categoryPath" | "brands" | "dealsOnly"
  >,
) {
  return db
    .selectDistinct({ slug: brands.slug, name: brands.name })
    .from(brands)
    .innerJoin(productBrands, eq(productBrands.brandSlug, brands.slug))
    .innerJoin(products, eq(productBrands.productId, products.id))
    .leftJoin(productDiscounts, activeDiscount)
    .where(
      or(
        publishedSearch(query, db),
        query.brands?.length
          ? and(
              eq(products.status, "Published"),
              inArray(brands.slug, query.brands),
            )
          : undefined,
      ),
    )
    .orderBy(asc(brands.name), asc(brands.slug));
}

function matchingSpecification({ key, values }: StoreSpecificationFilter) {
  return and(
    eq(productSpecifications.key, key),
    inArray(productSpecifications.value, values),
  );
}

export async function readStoreSpecificationOptions(
  db: DbExecutor,
  query: Pick<
    StoreCatalogQuery,
    "term" | "categoryPath" | "brands" | "dealsOnly" | "specifications"
  >,
) {
  const rows = await db
    .select({
      key: productSpecifications.key,
      label: sql<string>`min(${productSpecifications.label})`,
      value: productSpecifications.value,
    })
    .from(productSpecifications)
    .innerJoin(products, eq(products.id, productSpecifications.productId))
    .leftJoin(productBrands, eq(productBrands.productId, products.id))
    .leftJoin(brands, eq(brands.slug, productBrands.brandSlug))
    .leftJoin(productDiscounts, activeDiscount)
    .where(
      and(
        eq(products.status, "Published"),
        eq(productSpecifications.filterable, true),
        or(
          and(
            publishedSearch(query, db),
            query.brands?.length
              ? inArray(brands.slug, query.brands)
              : undefined,
          ),
          ...(query.specifications ?? []).map(matchingSpecification),
        ),
      ),
    )
    .groupBy(productSpecifications.key, productSpecifications.value)
    .orderBy(asc(productSpecifications.key), asc(productSpecifications.value));
  const groups = new Map<
    string,
    { key: string; label: string; values: string[] }
  >();
  for (const { key, label, value } of rows) {
    const group = groups.get(key) ?? { key, label, values: [] };
    group.values.push(value);
    groups.set(key, group);
  }
  return [...groups.values()];
}
