import type { Metadata } from "next";
import { Suspense } from "react";
import { readProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import ProductDetailPage, {
  getPublishedProduct,
  productMetadata,
} from "@/lib/presentation/ui/features/commerce/ProductDetailPage";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  return productMetadata(product, await readProductSeo(product.id));
}

async function ProductContent({ params }: Props) {
  const { slug } = await params;
  return <ProductDetailPage product={await getPublishedProduct(slug)} />;
}

export default function StoreProductPage(props: Props) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <ProductContent {...props} />
    </Suspense>
  );
}
