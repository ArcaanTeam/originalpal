import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreBrowseFooter from "@/lib/presentation/ui/features/commerce/StoreBrowseFooter";
import StoreDealsPage from "@/lib/presentation/ui/features/commerce/StoreDealsPage";

export const metadata: Metadata = { title: getDictionary().store.deals };

export default function StoreDealsRoute(
  props: ComponentProps<typeof StoreDealsPage>,
) {
  return (
    <>
      <Suspense fallback={<CommerceScreenLoading area="store" />}>
        <StoreDealsPage {...props} />
      </Suspense>
      <Suspense>
        <StoreBrowseFooter />
      </Suspense>
    </>
  );
}
