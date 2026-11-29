import type { Metadata } from "next";
import { Suspense } from "react";
import { getServerEnv } from "@/lib/infrastructure/env";
import {
  loadStoreCategory,
  StoreCategoryPage,
} from "@/lib/presentation/ui/features/category/StoreCategoryPages";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await loadStoreCategory(slug);
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  return {
    title: category.name,
    metadataBase: origin ? new URL(origin) : undefined,
    alternates: {
      canonical: `/store/category/${encodeURIComponent(category.slug)}`,
    },
  };
}
async function Content({ params }: Props) {
  const { slug } = await params;
  return <StoreCategoryPage slug={slug} />;
}
export default function StoreCategoryRoute(props: Props) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <Content {...props} />
    </Suspense>
  );
}
