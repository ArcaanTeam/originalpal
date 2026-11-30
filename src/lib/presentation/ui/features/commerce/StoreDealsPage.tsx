import StoreCatalogPage, { type StoreSearchParams } from "./StoreCatalogPage";

export default function StoreDealsPage({
  searchParams,
}: {
  searchParams: StoreSearchParams;
}) {
  return StoreCatalogPage({
    searchParams,
    pathname: "/store/deals",
    dealsOnly: true,
  });
}
