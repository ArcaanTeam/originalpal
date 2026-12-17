import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { StoreCategoriesPage } from "@/lib/presentation/ui/features/category/StoreCategoryPages";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import { publicMetadata } from "@/app/store/publicMetadata";

export function generateMetadata() {
  const d = getDictionary();
  return publicMetadata("/store/categories", {
    title: d.category.title,
    description: d.storeSeo.categories,
  });
}

export default function StoreCategoriesRoute() {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreCategoriesPage />
    </Suspense>
  );
}
