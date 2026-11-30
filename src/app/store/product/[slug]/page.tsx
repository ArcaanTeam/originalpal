import type { Metadata } from "next";
import { Suspense } from "react";
import { readProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import ProductDetailPage, {
  getPublishedProduct,
  getProductGallery,
  productMetadata,
} from "@/lib/presentation/ui/features/commerce/ProductDetailPage";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  const [seo, gallery] = await Promise.all([
    readProductSeo(product.id),
    product.image ? [] : getProductGallery(product.id),
  ]);
  return productMetadata(
    { ...product, image: product.image ?? gallery[0] },
    seo,
  );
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
