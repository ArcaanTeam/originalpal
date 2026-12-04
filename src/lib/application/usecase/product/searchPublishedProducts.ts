import "server-only";
import type { ProductRepository } from "@/lib/application/port/product";
import {
  normalizeSearchText,
  productSearchTerms,
} from "@/lib/domain/product/searchText";

export { productSearchTerms };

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
