import type { StoreCatalogPageResult } from "@/lib/application/port/store-catalog";
import type { Product } from "@/lib/domain/entity/product";
import { applyUnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { listAvailableProductIds } from "@/lib/infrastructure/container";
import { readActiveProductDiscounts } from "@/lib/infrastructure/persistence/product/readActiveProductDiscounts";
import { readProductGalleryCovers } from "@/lib/infrastructure/persistence/product/readProductGallery";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import type { StoreProductCardView } from "./StoreProductCards";

const toman = new Intl.NumberFormat("fa-IR");

export default async function loadStoreProductCards(
  products: Product[],
): Promise<(StoreProductCardView & { priceToman: number })[]> {
  const ids = products.map(({ id }) => id);
  const [availableIds, discounts, covers] = await Promise.all([
    listAvailableProductIds(ids),
    readActiveProductDiscounts(ids),
    loadStoreGalleryCovers(products),
  ]);
  return products.map((product) => {
    const discount = discounts.get(product.id);
    const price = discount
      ? applyUnitDiscount(product.priceToman, discount)
      : product.priceToman;
    return toStoreProductCard(
      product,
      price,
      availableIds.has(product.id),
      covers.get(product.id),
    );
  });
}

export async function loadStoreCatalogCards(
  items: StoreCatalogPageResult["items"],
) {
  const covers = await loadStoreGalleryCovers(
    items.map(({ product }) => product),
  );
  return items.map(({ product, priceToman, available }) =>
    toStoreProductCard(product, priceToman, available, covers.get(product.id)),
  );
}

export function loadStoreGalleryCovers(products: Product[]) {
  return readProductGalleryCovers(
    products.filter(({ image }) => !image).map(({ id }) => id),
  );
}

export function toStoreProductCard(
  product: Product,
  price: number,
  available: boolean,
  cover?: Product["image"],
): StoreProductCardView & { priceToman: number } {
  const labels = getDictionary().store;
  return {
    slug: product.slug,
    href: `/store/product/${encodeURIComponent(product.slug)}`,
    name: product.name,
    description: product.description,
    image: product.image ?? cover,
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
}
