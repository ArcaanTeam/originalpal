import { productSearchTerms } from "@/lib/domain/product/searchText";

export type CollectionValue = string | number | boolean | null;
export type CollectionQuery = {
  page: number;
  pageSize: number;
  q: string;
  sort?: string;
  filters: Record<string, string>;
};

export const DEFAULT_PAGE_SIZE = 12;

export const initialCollectionQuery: CollectionQuery = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  q: "",
  filters: {},
};

export type CollectionPagination = {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
};

export type CollectionState = {
  query: CollectionQuery;
  pagination: CollectionPagination;
};

export function collectionSearchParams(query: CollectionQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    ...query.filters,
  });
  if (query.q) params.set("q", query.q);
  if (query.sort) params.set("sort", query.sort);
  return params;
}

export type CollectionRules = {
  sorts: readonly string[];
  filters?: Record<string, readonly string[]>;
};

export class CollectionQueryError extends Error {
  constructor(readonly field: string) {
    super(`Invalid collection parameter: ${field}`);
  }
}

export function parseCollection(
  params: URLSearchParams,
  rules: CollectionRules,
): CollectionQuery {
  function read(field: string) {
    if (params.getAll(field).length > 1) throw new CollectionQueryError(field);
    return params.get(field) ?? undefined;
  }
  function integer(field: string, fallback: number, max: number) {
    const value = read(field);
    if (value === undefined) return fallback;
    if (!/^[1-9]\d{0,7}$/.test(value) || Number(value) > max)
      throw new CollectionQueryError(field);
    return Number(value);
  }
  const q = read("q")?.trim() ?? "";
  if (q.length > 200 || q.includes("\0")) throw new CollectionQueryError("q");
  const sort = read("sort");
  if (sort !== undefined && !rules.sorts.includes(sort.replace(/^-/, "")))
    throw new CollectionQueryError("sort");
  const filters = Object.fromEntries(
    Object.entries(rules.filters ?? {}).flatMap(([field, allowed]) => {
      const value = read(field);
      if (value === undefined) return [];
      if (!allowed.includes(value)) throw new CollectionQueryError(field);
      return [[field, value]];
    }),
  );
  return {
    page: integer("page", 1, 10_000_000),
    pageSize: integer("pageSize", DEFAULT_PAGE_SIZE, 100),
    q,
    sort,
    filters,
  };
}

const collator = new Intl.Collator("fa", {
  numeric: true,
  sensitivity: "base",
});

function compare(left: CollectionValue, right: CollectionValue) {
  if (typeof left === "number" && typeof right === "number")
    return left - right;
  return collator.compare(String(left), String(right));
}

export function collect<T>(
  source: readonly T[],
  query: CollectionQuery,
  definition: {
    fields: Record<string, (row: T) => CollectionValue>;
    search: readonly string[];
    id(row: T): string;
  },
) {
  const { fields, search, id } = definition;
  const terms = productSearchTerms(query.q);
  const filters = Object.entries(query.filters);
  const rows = source.filter((row) => {
    if (
      !filters.every(([field, value]) => String(fields[field](row)) === value)
    )
      return false;
    if (!terms.length) return true;
    const text = productSearchTerms(
      search.map((field) => fields[field](row) ?? "").join(" "),
    ).join(" ");
    return terms.every((term) => text.includes(term));
  });
  if (query.sort) {
    const descending = query.sort.startsWith("-");
    const read = fields[query.sort.replace(/^-/, "")];
    rows.sort((a, b) => {
      const left = read(a);
      const right = read(b);
      if (left === null || right === null) {
        if (left !== right) return left === null ? 1 : -1;
      } else {
        const order = compare(left, right);
        if (order) return descending ? -order : order;
      }
      return id(a).localeCompare(id(b));
    });
  }

  const total = rows.length;
  const pageCount = Math.ceil(total / query.pageSize);
  const page = Math.min(query.page, Math.max(pageCount, 1));
  const offset = (page - 1) * query.pageSize;
  return {
    rows: rows.slice(offset, offset + query.pageSize),
    pagination: { page, pageSize: query.pageSize, total, pageCount },
  };
}
