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
  return async function searchPublishedProducts(
    query: string,
    latestLimit?: number,
  ) {
    const terms = productSearchTerms(query);
    if (!terms.length && latestLimit !== undefined)
      return repository.listPublished(latestLimit);
    const products = await repository.listPublished();
    if (!terms.length) return products;

    const matches = products.filter((product) => {
      const text = normalizeSearchText(
        `${product.name} ${product.description} ${product.sku}`,
      );
      return terms.every((term) => text.includes(term));
    });
    return latestLimit === undefined
      ? matches
      : matches.slice(Math.max(0, matches.length - latestLimit));
  };
}
