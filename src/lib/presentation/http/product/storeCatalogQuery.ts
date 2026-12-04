import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import { normalizeDigits } from "@/lib/domain/customer/phone";

export type StoreSearchQuery = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseSpecifications(input: StoreSearchQuery[string]) {
  const options = Array.isArray(input) ? input : input ? [input] : [];
  const byKey = new Map<string, Set<string>>();
  for (const option of options.slice(0, 24)) {
    const separator = option.indexOf(":");
    if (separator < 1 || separator > 80 || option.length > 381) continue;
    const key = option.slice(0, separator);
    const value = option.slice(separator + 1);
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) ||
      !value.trim() ||
      value.includes("\0")
    )
      continue;
    const values = byKey.get(key) ?? new Set<string>();
    values.add(value);
    byKey.set(key, values);
  }
  return [...byKey].map(([key, values]) => ({ key, values: [...values] }));
}

export function parseStoreSearchOptions(query: StoreSearchQuery = {}) {
  const requestedSort = first(query.sort);
  const max = normalizeDigits(first(query.max)?.trim() ?? "");
  const brandValues = Array.isArray(query.brand) ? query.brand : [query.brand];
  const brands = [
    ...new Set(
      brandValues.filter(
        (slug): slug is string =>
          typeof slug === "string" &&
          slug.length <= 80 &&
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),
      ),
    ),
  ].slice(0, 20);
  const page = normalizeDigits(first(query.page)?.trim() ?? "");
  return {
    page: /^[1-9]\d{0,8}$/.test(page) ? Number(page) : 1,
    term: first(query.q)?.replaceAll("\0", "").trim().slice(0, 120) ?? "",
    brands,
    specifications: parseSpecifications(query.spec),
    stockOnly: first(query.stock) === "1",
    maxPrice: /^\d{1,15}$/.test(max) ? Number(max) : undefined,
    sort:
      requestedSort === "price-asc" ||
      requestedSort === "price-desc" ||
      requestedSort === "best-selling"
        ? requestedSort
        : "default",
  } as const;
}

export type StoreSearchOptions = ReturnType<typeof parseStoreSearchOptions>;

export const storeCatalogPageSize = DEFAULT_PAGE_SIZE;
