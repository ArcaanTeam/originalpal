import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import StoreProductAvailability, {
  type StoreProductAvailabilityView,
} from "./StoreProductAvailability";
import StoreProductImage, {
  type StoreProductImageView,
} from "./StoreProductImage";

export interface ProductDetailUIProps {
  translations: Record<"sku" | "backToStore" | "emptyDescription", string>;
  backHref?: string;
  backLabel?: string;
  previewNotice?: string;
  purchaseAction?: ReactNode;
  wishlistAction?: ReactNode;
  comparisonAction?: ReactNode;
  reviews?: ReactNode;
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
  backHref = "/store",
  backLabel = t.backToStore,
  previewNotice,
  purchaseAction,
  wishlistAction,
  comparisonAction,
  reviews,
  availability,
}: ProductDetailUIProps) {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#fbfbf9] px-4 py-8 text-[#263630]"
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
        <article className="grid gap-8 rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8 md:grid-cols-2">
          <div className="relative grid min-h-64 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
            <StoreProductImage image={product.image} />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#77837c]">
              {t.sku} <bdi dir="ltr">{product.sku}</bdi>
            </p>
            <h1 className="mt-3 text-2xl leading-relaxed font-black">
              {product.name}
            </h1>
            <p className="mt-4 text-sm leading-8 whitespace-pre-wrap text-[#68756e]">
              {product.description || t.emptyDescription}
            </p>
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
            {wishlistAction}
            {comparisonAction}
          </div>
        </article>
        {reviews}
      </div>
    </main>
  );
}
