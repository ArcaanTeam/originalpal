import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreCatalogPage, {
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import { publicMetadata } from "@/app/store/publicMetadata";

export function generateMetadata() {
  const d = getDictionary();
  return publicMetadata("/store/products", {
    title: d.store.catalogTitle,
    description: d.storeSeo.products,
  });
}

export default function StoreProductsRoute({
  searchParams,
}: {
  searchParams: StoreSearchParams;
}) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreCatalogPage
        pathname="/store/products"
        searchParams={searchParams}
      />
    </Suspense>
  );
}
