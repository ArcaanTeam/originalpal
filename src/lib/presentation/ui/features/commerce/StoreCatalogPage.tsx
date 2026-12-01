import { connection } from "next/server";
import { Suspense } from "react";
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
import StoreDealCountdown from "./StoreDealCountdown";
import StoreHomeCatalogRail from "./StoreHomeCatalogRail";
import StoreSearchControls from "./StoreSearchControls";
import StoreSearchEmptyUI from "./StoreSearchEmptyUI";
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
  dealCategories,
}: {
  searchParams: StoreSearchParams;
  pathname: string;
  dealCategories?: { path: string; name: string; slug: string }[];
  category?: { path: string; name: string; slug: string };
}) {
  await connection();
  const params = await searchParams;
  const options = parseStoreSearchOptions(params);
  const dealsOnly = dealCategories !== undefined;
  const dealCategory = dealCategories?.find(
    ({ slug }) => slug === params.category,
  );
  const selectedCategory = dealCategory ?? category;
  const { term: query } = options;
  const isSearch = pathname === "/store/search";
  const { store: labels, category: categoryLabels } = getDictionary();
  const catalogQuery = {
    ...options,
    categoryPath: selectedCategory?.path,
    dealsOnly,
  };
  const [{ items, page, pageCount, total, nextDeal }, brands, specifications] =
    await Promise.all([
      listStoreCatalogPage({ ...catalogQuery, pageSize: storeCatalogPageSize }),
      listStoreBrandOptions(catalogQuery),
      listStoreSpecificationOptions(catalogQuery),
    ]);
  const cards = await loadStoreCatalogCards(items);
  const hasFilters =
    options.stockOnly ||
    options.maxPrice !== undefined ||
    options.brands.length > 0 ||
    options.specifications.length > 0;
  const clearHref = query
    ? pathname + "?" + new URLSearchParams({ q: query })
    : pathname;
  const numbers = new Intl.NumberFormat("fa-IR");
  const controls = {
    action: pathname,
    dealCategory: dealCategory?.slug,
    options,
    brands,
    specifications,
    resetHref: hasFilters
      ? storeResultsHref(
          pathname,
          {
            ...options,
            stockOnly: false,
            maxPrice: undefined,
            brands: [],
            specifications: [],
          },
          1,
          dealCategory?.slug,
        )
      : undefined,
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
      categoryBanner={Boolean(category)}
      desktopSidebar={isSearch && cards.length > 0}
      resultCount={
        total > 0
          ? formatMessage(labels.catalogCount, { count: numbers.format(total) })
          : undefined
      }
      searchAction={pathname}
      categorySlug={selectedCategory?.slug}
      dealCategory={dealCategory?.slug}
      introduction={dealsOnly ? labels.dealsDescription : undefined}
      bannerAside={
        nextDeal && (
          <StoreDealCountdown
            key={nextDeal.endsAt.toISOString()}
            remainingMs={nextDeal.remainingMs}
            label={labels.dealsRemaining}
            ended={labels.dealEnded}
            daysLabel={labels.dealsDays}
          />
        )
      }
      categoryLinks={
        dealCategories && {
          label: categoryLabels.title,
          items: [
            {
              label: categoryLabels.all,
              href: storeResultsHref(pathname, options, 1),
              selected: !dealCategory,
            },
            ...dealCategories.map(({ name, slug }) => ({
              label: name,
              href: storeResultsHref(pathname, options, 1, slug),
              selected: slug === dealCategory?.slug,
            })),
          ],
        }
      }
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
                  ? storeResultsHref(
                      pathname,
                      options,
                      page - 1,
                      dealCategory?.slug,
                    )
                  : undefined,
              next:
                page < pageCount
                  ? storeResultsHref(
                      pathname,
                      options,
                      page + 1,
                      dealCategory?.slug,
                    )
                  : undefined,
            }
          : undefined
      }
      controls={
        <StoreSearchControls
          {...controls}
          sidebar={isSearch && cards.length > 0}
          compact={
            dealsOnly || Boolean(category) || (isSearch && cards.length === 0)
          }
        />
      }
      mobileControls={<StoreSearchControls mobile {...controls} />}
      emptyContent={
        isSearch && cards.length === 0 ? (
          <>
            <StoreSearchEmptyUI
              clearHref={hasFilters ? clearHref : undefined}
              translations={{
                title: labels.searchEmptyTitle,
                description: labels.searchEmptyDescription,
                clear: labels.searchClearFilters,
                spellingTip: labels.searchSpellingTip,
                simplifyTip: labels.searchSimplifyTip,
                categories: categoryLabels.all,
                home: labels.backToStore,
              }}
            />
            <Suspense fallback={null}>
              <StoreHomeCatalogRail kind="popular" />
            </Suspense>
          </>
        ) : undefined
      }
      emptyMessage={
        isSearch || query || hasFilters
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
