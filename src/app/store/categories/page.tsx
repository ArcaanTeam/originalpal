import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { StoreCategoriesPage } from "@/lib/presentation/ui/features/category/StoreCategoryPages";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";

export const metadata = { title: getDictionary().category.title };

export default function StoreCategoriesRoute() {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreCategoriesPage />
    </Suspense>
  );
}
