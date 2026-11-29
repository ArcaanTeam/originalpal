import { connection } from "next/server";
import { searchPublishedProducts } from "@/lib/infrastructure/container";
import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import StoreCatalogUI from "./StoreCatalogUI";
import loadStoreProductCards from "./loadStoreProductCards";

export type StoreSearchParams = Promise<{ q?: string | string[] }>;

export async function getStoreSearchTerm(searchParams?: StoreSearchParams) {
  const value = (await searchParams)?.q;
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 120) ?? "";
}

export default async function StoreCatalogPage({
  searchParams,
}: {
  searchParams?: StoreSearchParams;
}) {
  await connection();
  const query = await getStoreSearchTerm(searchParams);
  const labels = getDictionary().store;
  const products = await searchPublishedProducts(query);
  return (
    <StoreCatalogUI
      title={
        query
          ? formatMessage(labels.searchResults, { query })
          : labels.catalogTitle
      }
      query={query}
      products={await loadStoreProductCards(products)}
      emptyMessage={query ? labels.noResults : labels.emptyCatalog}
      translations={labels}
    />
  );
}
