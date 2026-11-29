import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreCatalogPage from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";

export const metadata: Metadata = { title: getDictionary().store.catalogTitle };

export default function StoreProductsRoute() {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreCatalogPage />
    </Suspense>
  );
}
