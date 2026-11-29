import type { Product } from "@/lib/domain/entity/product";

export function productStructuredData(
  origin: string,
  product: Pick<Product, "name" | "sku" | "description" | "slug" | "image">,
  priceToman: number,
  available: boolean,
): string {
  const url = new URL(
    `/store/product/${encodeURIComponent(product.slug)}`,
    origin,
  ).href;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description || undefined,
    image: product.image
      ? [new URL(product.image.url, origin).href]
      : undefined,
    url,
    offers: {
      "@type": "Offer",
      url,
      price: (BigInt(priceToman) * BigInt(10)).toString(),
      priceCurrency: "IRR",
      availability: available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  }).replace(/</g, "\\u003c");
}
