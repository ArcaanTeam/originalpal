import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import {
  loadStoreCategory,
  StoreCategoryPage,
} from "@/lib/presentation/ui/features/category/StoreCategoryPages";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import type { StoreSearchParams } from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import { publicMetadata } from "@/app/store/publicMetadata";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: StoreSearchParams;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await loadStoreCategory(slug);
  return publicMetadata(
    `/store/category/${encodeURIComponent(category.slug)}`,
    {
      title: category.name,
      description: getDictionary().storeSeo.category.replace(
        "{name}",
        category.name,
      ),
    },
  );
}
async function Content({ params, searchParams }: Props) {
  const { slug } = await params;
  return <StoreCategoryPage slug={slug} searchParams={searchParams} />;
}
export default function StoreCategoryRoute(props: Props) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <Content {...props} />
    </Suspense>
  );
}
