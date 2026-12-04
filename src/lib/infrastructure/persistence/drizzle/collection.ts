import "server-only";
import { and, asc, desc, or, sql, type SQL, type SQLWrapper } from "drizzle-orm";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import { productSearchTerms } from "@/lib/domain/product/searchText";

export function sqlCollectionClause(query: CollectionQuery, definition: {
  id: SQLWrapper;
  fallbackOrder: SQL;
  search: SQLWrapper[];
  fields: Record<string, SQLWrapper>;
}) {
  const { fields, search, id } = definition;
  const where = and(
    ...productSearchTerms(query.q).map((term) => or(...search.map((field) => sql`
      strpos(translate(lower(normalize(coalesce(${field}::text, ''), NFKC)),
        ${"يىك۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩\u200c"}, ${"ییک01234567890123456789 "}), ${term}) > 0
    `))),
    ...Object.entries(query.filters).map(([field, value]) => sql`${fields[field]}::text = ${value}`),
  );
  const field = query.sort && fields[query.sort.replace(/^-/, "")];
  const order = field
    ? sql`${query.sort?.startsWith("-") ? desc(field) : asc(field)} nulls last`
    : definition.fallbackOrder;
  return { where, orderBy: [order, asc(id)] };
}

export async function pageSqlCollection<T>(
  query: CollectionQuery,
  total: number,
  read: (offset: number, limit: number) => PromiseLike<T[]>,
) {
  const pageCount = Math.ceil(total / query.pageSize);
  const page = Math.min(query.page, Math.max(pageCount, 1));
  const rows = total ? await read((page - 1) * query.pageSize, query.pageSize) : [];
  return { rows, pagination: { page, pageSize: query.pageSize, total, pageCount } };
}
