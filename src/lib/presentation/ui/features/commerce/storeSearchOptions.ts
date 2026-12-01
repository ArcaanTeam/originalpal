import type { StoreSearchOptions } from "@/lib/presentation/http/product/storeCatalogQuery";

export function storeResultsHref(
  pathname: string,
  options: StoreSearchOptions,
  page: number,
  dealCategory?: string,
) {
  const query = storeResultsParams(options);
  if (dealCategory) query.set("category", dealCategory);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return search ? pathname + "?" + search : pathname;
}

export function storeResultsParams(options: StoreSearchOptions) {
  const query = new URLSearchParams();
  if (options.term) query.set("q", options.term);
  if (options.stockOnly) query.set("stock", "1");
  if (options.maxPrice !== undefined)
    query.set("max", String(options.maxPrice));
  if (options.sort !== "default") query.set("sort", options.sort);
  for (const brand of options.brands) query.append("brand", brand);
  for (const { key, values } of options.specifications) {
    for (const value of values) query.append("spec", key + ":" + value);
  }
  return query;
}

export function storeBrandHref(slug: string) {
  return "/store/products?" + new URLSearchParams({ brand: slug });
}
