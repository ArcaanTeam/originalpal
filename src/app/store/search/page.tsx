import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreCatalogPage, {
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";

export const metadata: Metadata = {
  title: getDictionary().store.search,
  robots: { index: false, follow: true },
};

export default function StoreSearchRoute({
  searchParams,
}: {
  searchParams: StoreSearchParams;
}) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreCatalogPage pathname="/store/search" searchParams={searchParams} />
    </Suspense>
  );
}
