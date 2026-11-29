import type { Product } from "@/lib/domain/entity/product";
import { applyUnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { listAvailableProductIds } from "@/lib/infrastructure/container";
import { readActiveProductDiscounts } from "@/lib/infrastructure/persistence/product/readActiveProductDiscounts";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import type { StoreProductCardView } from "./StoreProductCards";

const toman = new Intl.NumberFormat("fa-IR");

export default async function loadStoreProductCards(
  products: Product[],
): Promise<(StoreProductCardView & { priceToman: number })[]> {
  const ids = products.map(({ id }) => id);
  const [availableIds, discounts] = await Promise.all([
    listAvailableProductIds(ids),
    readActiveProductDiscounts(ids),
  ]);
  const labels = getDictionary().store;
  return products.map((product) => {
    const available = availableIds.has(product.id);
    const discount = discounts.get(product.id);
    const price = discount
      ? applyUnitDiscount(product.priceToman, discount)
      : product.priceToman;
    return {
      slug: product.slug,
      href: `/store/product/${encodeURIComponent(product.slug)}`,
      name: product.name,
      description: product.description,
      image: product.image,
      priceToman: price,
      priceLabel: `${toman.format(price)} ${labels.toman}`,
      listPriceLabel:
        price !== product.priceToman
          ? `${toman.format(product.priceToman)} ${labels.toman}`
          : undefined,
      availability: {
        available,
        label: available ? labels.inStock : labels.outOfStock,
      },
    };
  });
}
