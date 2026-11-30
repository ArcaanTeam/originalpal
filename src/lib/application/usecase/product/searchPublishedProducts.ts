import "server-only";
import type { ProductRepository } from "@/lib/application/port/product";

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\u200c/g, " ")
    .trim();
}

export function productSearchTerms(query: string) {
  return normalizeSearchText(query).split(/\s+/).filter(Boolean);
}

export function searchPublishedProductsUseCase(
  repository: Pick<ProductRepository, "listPublished">,
) {
  return async function searchPublishedProducts(query: string) {
    const terms = productSearchTerms(query);
    const products = await repository.listPublished();
    if (!terms.length) return products;

    return products.filter((product) => {
      const text = normalizeSearchText(
        `${product.name} ${product.description} ${product.sku}`,
      );
      return terms.every((term) => text.includes(term));
    });
  };
}
