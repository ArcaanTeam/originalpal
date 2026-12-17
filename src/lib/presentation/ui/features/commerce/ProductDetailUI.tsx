import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Link from "./StoreLink";
import StoreProductAvailability, {
  type StoreProductAvailabilityView,
} from "./StoreProductAvailability";
import StoreProductImage, {
  type StoreProductImageView,
} from "./StoreProductImage";

export interface ProductDetailUIProps {
  translations: Record<"sku" | "backToStore" | "emptyDescription", string>;
  heading?: string;
  tags?: string[];
  backHref?: string;
  backLabel?: string;
  previewNotice?: string;
  purchaseAction?: ReactNode;
  variantPurchase?: ReactNode;
  wishlistAction?: ReactNode;
  comparisonAction?: ReactNode;
  reviews?: ReactNode;
  questions?: ReactNode;
  gallery?: ReactNode;
  shareAction?: ReactNode;
  sectionNavigation?: ReactNode;
  brandLink?: ReactNode;
  specifications?: ReactNode;
  relatedProducts?: ReactNode;
  availability?: StoreProductAvailabilityView;
  product: {
    name: string;
    sku: string;
    description: string;
    image?: StoreProductImageView;
    priceLabel: string;
    listPriceLabel?: string;
  };
}

export default function ProductDetailUI({
  product,
  translations: t,
  heading,
  tags,
  backHref = "/store",
  backLabel = t.backToStore,
  previewNotice,
  purchaseAction,
  variantPurchase,
  wishlistAction,
  comparisonAction,
  reviews,
  questions,
  gallery,
  shareAction,
  sectionNavigation,
  brandLink,
  specifications,
  relatedProducts,
  availability,
}: ProductDetailUIProps) {
  return (
    <main
      dir="rtl"
      className={
        previewNotice
          ? "min-h-0 text-foreground"
          : "min-h-screen bg-[#fbfbf9] px-4 py-8 text-[#263630]"
      }
    >
      <div className="mx-auto max-w-5xl">
        <Link
          href={backHref}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#087e68]"
        >
          <ArrowRight aria-hidden="true" size={16} /> {backLabel}
        </Link>
        {previewNotice && (
          <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {previewNotice}
          </p>
        )}
        <article className="grid gap-8 rounded-3xl border border-[#eeece7] bg-white p-5 text-[#263630] sm:p-8 md:grid-cols-2">
          {gallery ?? (
            <div className="relative grid min-h-64 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
              <StoreProductImage image={product.image} />
            </div>
          )}
          <div className="flex flex-col justify-center">
            {!variantPurchase && (
              <p className="text-xs font-semibold text-[#77837c]">
                {t.sku} <bdi dir="ltr">{product.sku}</bdi>
              </p>
            )}
            {brandLink}
            <h1 className="mt-3 text-2xl leading-relaxed font-black">
              {heading ?? product.name}
            </h1>
            {!!tags?.length && (
              <ul
                aria-label="برچسب‌های محصول"
                className="mt-2 flex flex-wrap gap-2 text-sm"
              >
                {[...new Set(tags)].map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/store/search?q=${encodeURIComponent(tag)}`}
                      className="inline-flex min-h-9 items-center rounded-full border px-3"
                    >
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm leading-8 whitespace-pre-wrap text-[#68756e]">
              {product.description || t.emptyDescription}
            </p>
            {variantPurchase ?? (
              <>
                <p className="mt-8 text-xl font-black text-[#173a30]">
                  {product.priceLabel}
                </p>
                {product.listPriceLabel && (
                  <del className="text-xs text-[#68756e]">
                    {product.listPriceLabel}
                  </del>
                )}
                {availability && (
                  <div className="mt-3">
                    <StoreProductAvailability availability={availability} />
                  </div>
                )}
                {!previewNotice &&
                  availability?.available !== false &&
                  purchaseAction}
              </>
            )}
            {wishlistAction}
            {comparisonAction}
            {shareAction}
          </div>
        </article>
        {sectionNavigation}
        {specifications}
        {reviews}
        {questions}
        {relatedProducts}
      </div>
    </main>
  );
}
