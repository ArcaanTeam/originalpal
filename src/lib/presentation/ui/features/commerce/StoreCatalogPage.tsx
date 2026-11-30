import { connection } from "next/server";
import {
  listStoreBrandOptions,
  listStoreCatalogPage,
  listStoreSpecificationOptions,
} from "@/lib/infrastructure/container";
import {
  parseStoreSearchOptions,
  storeCatalogPageSize,
  type StoreSearchQuery,
} from "@/lib/presentation/http/product/storeCatalogQuery";
import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import StoreCatalogUI from "./StoreCatalogUI";
import StoreSearchControls from "./StoreSearchControls";
import { loadStoreCatalogCards } from "./loadStoreProductCards";
import { storeResultsHref } from "./storeSearchOptions";

export type StoreSearchParams = Promise<StoreSearchQuery>;

export async function getStoreSearchTerm(searchParams?: StoreSearchParams) {
  return parseStoreSearchOptions(await searchParams).term;
}

export default async function StoreCatalogPage({
  searchParams,
  pathname,
  category,
  dealsOnly = false,
}: {
  searchParams: StoreSearchParams;
  pathname: string;
  dealsOnly?: boolean;
  category?: { path: string; name: string; slug: string };
}) {
  await connection();
  const options = parseStoreSearchOptions(await searchParams);
  const { term: query } = options;
  const isSearch = pathname === "/store/search";
  const { store: labels, category: categoryLabels } = getDictionary();
  const catalogQuery = { ...options, categoryPath: category?.path, dealsOnly };
  const [{ items, page, pageCount }, brands, specifications] =
    await Promise.all([
      listStoreCatalogPage({ ...catalogQuery, pageSize: storeCatalogPageSize }),
      listStoreBrandOptions(catalogQuery),
      listStoreSpecificationOptions(catalogQuery),
    ]);
  const cards = await loadStoreCatalogCards(items);
  const numbers = new Intl.NumberFormat("fa-IR");
  const controls = {
    action: pathname,
    options,
    brands,
    specifications,
    translations: labels,
  };
  return (
    <StoreCatalogUI
      title={
        category?.name ??
        (query
          ? formatMessage(labels.searchResults, { query })
          : dealsOnly
            ? labels.deals
            : labels.catalogTitle)
      }
      query={query}
      searchAction={pathname}
      categorySlug={category?.slug}
      products={cards}
      pagination={
        pageCount > 1
          ? {
              current: formatMessage(labels.resultsPage, {
                current: numbers.format(page),
                total: numbers.format(pageCount),
              }),
              previous:
                page > 1
                  ? storeResultsHref(pathname, options, page - 1)
                  : undefined,
              next:
                page < pageCount
                  ? storeResultsHref(pathname, options, page + 1)
                  : undefined,
            }
          : undefined
      }
      controls={<StoreSearchControls {...controls} />}
      mobileControls={<StoreSearchControls mobile {...controls} />}
      emptyMessage={
        isSearch ||
        query ||
        options.stockOnly ||
        options.maxPrice !== undefined ||
        options.brands.length > 0 ||
        options.specifications.length > 0
          ? labels.noResults
          : category
            ? categoryLabels.emptyProducts
            : dealsOnly
              ? labels.emptyDeals
              : labels.emptyCatalog
      }
      translations={labels}
    />
  );
}
