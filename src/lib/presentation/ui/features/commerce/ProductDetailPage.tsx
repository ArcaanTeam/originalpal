import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import type { Product } from "@/lib/domain/entity/product";
import { applyUnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { getProductBySlug } from "@/lib/infrastructure/container";
import { getServerEnv } from "@/lib/infrastructure/env";
import { readProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import { readProductVideoName } from "@/lib/infrastructure/persistence/product/productVideoRepository";
import { readActiveProductDiscounts } from "@/lib/infrastructure/persistence/product/readActiveProductDiscounts";
import { readProductGallery } from "@/lib/infrastructure/persistence/product/readProductGallery";
import { readProductSpecifications } from "@/lib/infrastructure/persistence/product/readProductSpecifications";
import { readProductBrand } from "@/lib/infrastructure/persistence/product/readStoreBrands";
import { readStoreProductVariants } from "@/lib/infrastructure/persistence/product/readStoreProductVariants";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { productStructuredData } from "@/lib/presentation/seo/productStructuredData";
import CompareLink from "@/lib/presentation/ui/features/compare/CompareLink";
import CompareToggle from "@/lib/presentation/ui/features/compare/CompareToggle";
import ProductQuestions from "@/lib/presentation/ui/features/product-question/ProductQuestions";
import ProductReviews from "@/lib/presentation/ui/features/review/ProductReviews";
import ProductWishlistAction from "@/lib/presentation/ui/features/wishlist/ProductWishlistAction";
import ProductDetailUI from "./ProductDetailUI";
import ProductVariantPurchase from "./ProductVariantPurchase";
import RelatedProducts from "./RelatedProducts";
import ShareStoreLink from "./ShareStoreLink";
import Link from "./StoreLink";
import StoreProductGallery from "./StoreProductGallery";
import StoreProductSpecificationsUI from "./StoreProductSpecificationsUI";
import { storeBrandHref } from "./storeSearchOptions";

const labels = getDictionary().store;
const toman = new Intl.NumberFormat("fa-IR");
const formatPrice = (value: number) => `${toman.format(value)} ${labels.toman}`;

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

export const getProductGallery = cache(readProductGallery);
export const getProductSeo = cache(readProductSeo);

export function productMetadata(
  product: Product,
  seo?: {
    title: string | null;
    description: string | null;
    noindex: boolean;
    pageTitle?: string | null;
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
    title: seo?.pageTitle || title,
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
  const [rows, discounts, additionalImages, specifications, brand, seo, video] =
    await Promise.all([
      readStoreProductVariants(product.id),
      readActiveProductDiscounts([product.id]),
      getProductGallery(product.id),
      readProductSpecifications([product.id]),
      readProductBrand(product.id),
      getProductSeo(product.id),
      readProductVideoName(product.id),
    ]);
  const images = [
    ...new Map(
      [
        ...(product.image
          ? [{ ...product.image, title: seo?.coverTitle }]
          : []),
        ...additionalImages,
      ].map((image) => [image.url, image]),
    ).values(),
  ];
  const discount = discounts.get(product.id);
  const variants = rows.map(
    ({ id, sku, optionLabel, priceToman, available }) => {
      const price = discount
        ? applyUnitDiscount(priceToman, discount)
        : priceToman;
      return {
        id,
        sku,
        label: optionLabel ?? sku,
        price,
        priceLabel: formatPrice(price),
        listPriceLabel:
          price !== priceToman ? formatPrice(priceToman) : undefined,
        availability: {
          available,
          label: available ? labels.inStock : labels.outOfStock,
        },
      };
    },
  );
  const first = variants[0];
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  return (
    <>
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: productStructuredData(
              origin,
              { ...product, image: images[0] },
              first?.price ?? product.priceToman,
              first?.availability.available ?? false,
            ),
          }}
        />
      )}
      <ProductDetailUI
        translations={labels}
        heading={seo?.heading ?? undefined}
        tags={seo?.tags
          ?.split(/[,،]/)
          .map((tag) => tag.trim())
          .filter(Boolean)}
        brandLink={
          brand ? (
            <Link
              href={storeBrandHref(brand.slug)}
              className="inline-flex min-h-11 w-fit items-center font-semibold text-[#087e68] hover:underline"
            >
              {brand.name}
            </Link>
          ) : undefined
        }
        gallery={
          <div className="min-w-0 space-y-4">
            <StoreProductGallery images={images} />
            {video && (
              <video
                aria-label="ویدیوی معرفی محصول"
                controls
                preload="metadata"
                className="w-full rounded-xl"
                src={`/api/store/products/${product.id}/video`}
              />
            )}
          </div>
        }
        shareAction={
          <ShareStoreLink
            href={`/store/product/${encodeURIComponent(product.slug)}`}
            actionLabel="اشتراک‌گذاری محصول"
            copiedLabel="پیوند محصول کپی شد."
            copyLabel="پیوند محصول"
          />
        }
        sectionNavigation={
          <nav
            aria-label="بخش‌های محصول"
            className="mt-6 flex flex-wrap gap-2 rounded-xl border border-[#eeece7] bg-white p-2 text-sm font-semibold text-[#087e68]"
          >
            {!!specifications.get(product.id)?.length && (
              <a
                href="#product-specifications"
                className="inline-flex min-h-11 items-center px-3 hover:underline"
              >
                {labels.specifications}
              </a>
            )}
            <a
              href="#product-reviews"
              className="inline-flex min-h-11 items-center px-3 hover:underline"
            >
              دیدگاه‌ها
            </a>
            <a
              href="#product-questions"
              className="inline-flex min-h-11 items-center px-3 hover:underline"
            >
              پرسش‌ها
            </a>
          </nav>
        }
        specifications={
          <StoreProductSpecificationsUI
            title={labels.specifications}
            items={specifications.get(product.id) ?? []}
          />
        }
        comparisonAction={
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <CompareToggle slug={product.slug} name={product.name} />
            <CompareLink />
          </div>
        }
        wishlistAction={
          <Suspense>
            <ProductWishlistAction
              productId={product.id}
              productSlug={product.slug}
            />
          </Suspense>
        }
        reviews={
          <Suspense>
            <ProductReviews productId={product.id} productSlug={product.slug} />
          </Suspense>
        }
        questions={
          <Suspense>
            <ProductQuestions
              productId={product.id}
              productSlug={product.slug}
            />
          </Suspense>
        }
        relatedProducts={
          <Suspense>
            <RelatedProducts productId={product.id} />
          </Suspense>
        }
        variantPurchase={
          first ? (
            <Suspense>
              <ProductVariantPurchase variants={variants} />
            </Suspense>
          ) : undefined
        }
        availability={{ available: false, label: labels.outOfStock }}
        product={{
          name: product.name,
          sku: product.sku,
          description: product.description,
          image: product.image,
          priceLabel: formatPrice(product.priceToman),
        }}
      />
    </>
  );
}
