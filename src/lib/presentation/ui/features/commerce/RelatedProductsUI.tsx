import StoreProductCards, {
  type StoreProductCardView,
} from "./StoreProductCards";

export default function RelatedProductsUI({
  products,
  translations,
}: {
  products: StoreProductCardView[];
  translations: { relatedProducts: string; viewProduct: string };
}) {
  if (!products.length) return null;
  return (
    <section
      aria-labelledby="related-products-title"
      className="mt-8 space-y-4"
    >
      <h2 id="related-products-title" className="text-xl font-bold">
        {translations.relatedProducts}
      </h2>
      <StoreProductCards
        products={products}
        translations={translations}
        heading="h3"
        showCompareLink={false}
      />
    </section>
  );
}
