import { readRelatedProducts } from "@/lib/infrastructure/persistence/product/readRelatedProducts";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import RelatedProductsUI from "./RelatedProductsUI";
import loadStoreProductCards from "./loadStoreProductCards";

export default async function RelatedProducts({
  productId,
}: {
  productId: string;
}) {
  const products = await loadStoreProductCards(
    await readRelatedProducts(productId),
  );
  return (
    <RelatedProductsUI
      products={products}
      translations={getDictionary().store}
    />
  );
}
