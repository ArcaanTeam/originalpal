import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import type { Product } from "@/lib/domain/entity/product";
import { getProductBySlug } from "@/lib/infrastructure/container";
import { getServerEnv } from "@/lib/infrastructure/env";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { productStructuredData } from "@/lib/presentation/seo/productStructuredData";
import AddToGuestCart from "@/lib/presentation/ui/features/cart/AddToGuestCart";
import CompareLink from "@/lib/presentation/ui/features/compare/CompareLink";
import CompareToggle from "@/lib/presentation/ui/features/compare/CompareToggle";
import ProductReviews from "@/lib/presentation/ui/features/review/ProductReviews";
import ProductWishlistAction from "@/lib/presentation/ui/features/wishlist/ProductWishlistAction";
import ProductDetailUI from "./ProductDetailUI";
import loadStoreProductCards from "./loadStoreProductCards";

const labels = getDictionary().store;

export const getPublishedProduct = cache(async (slug: string) => {
  try {
    return await getProductBySlug(slug);
  } catch (error) {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    ) {
      notFound();
    }
    throw error;
  }
});

export function productMetadata(
  product: Product,
  seo?: {
    title: string | null;
    description: string | null;
    noindex: boolean;
  } | null,
): Metadata {
  const canonical = `/store/product/${encodeURIComponent(product.slug)}`;
  const summary = product.description.replace(/\s+/g, " ").trim();
  const title = seo?.title || product.name;
  const description =
    seo?.description ||
    (summary ? Array.from(summary).slice(0, 160).join("") : product.name);
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title,
    robots: seo?.noindex ? { index: false, follow: true } : undefined,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: "fa_IR",
      type: "website",
      images: product.image
        ? [{ url: product.image.url, alt: product.image.alt }]
        : undefined,
    },
  };
}

export default async function ProductDetailPage({
  product,
}: {
  product: Product;
}) {
  const [card] = await loadStoreProductCards([product]);
  const { available } = card.availability;
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  return (
    <>
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: productStructuredData(
              origin,
              product,
              card.priceToman,
              available,
            ),
          }}
        />
      )}
      <ProductDetailUI
        translations={labels}
        comparisonAction={
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <CompareToggle slug={product.slug} name={product.name} />
            <CompareLink />
          </div>
        }
        wishlistAction={
          <Suspense>
            <ProductWishlistAction productId={product.id} />
          </Suspense>
        }
        reviews={
          <Suspense>
            <ProductReviews productId={product.id} />
          </Suspense>
        }
        purchaseAction={
          available ? <AddToGuestCart variantId={product.id} /> : undefined
        }
        availability={{
          available,
          label: available ? labels.inStock : labels.outOfStock,
        }}
        product={{
          name: product.name,
          sku: product.sku,
          description: product.description,
          image: product.image,
          priceLabel: card.priceLabel,
          listPriceLabel: card.listPriceLabel,
        }}
      />
    </>
  );
}
