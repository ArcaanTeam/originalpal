"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StorefrontPromotion } from "@/lib/application/port/storefront-promotion";
import StoreProductImage from "./StoreProductImage";

export default function StorePromotionCarousel({
  promotions,
  translations: t,
}: {
  promotions: readonly StorefrontPromotion[];
  translations: Record<"title" | "next" | "previous", string>;
}) {
  const [index, setIndex] = useState(0);
  const current = Math.min(index, promotions.length - 1);
  const promotion = promotions[current];
  if (!promotion) return null;

  return (
    <section aria-labelledby="store-promotions-title" className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="store-promotions-title" className="text-lg font-black">
          {t.title}
        </h2>
        {promotions.length > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={t.previous}
              disabled={current === 0}
              onClick={() => setIndex(current - 1)}
              className="grid size-11 place-items-center rounded-xl border border-[#dce9e1] bg-white text-[#087e68] disabled:opacity-40"
            >
              <ChevronRight aria-hidden="true" size={19} />
            </button>
            <button
              type="button"
              aria-label={t.next}
              disabled={current === promotions.length - 1}
              onClick={() => setIndex(current + 1)}
              className="grid size-11 place-items-center rounded-xl border border-[#dce9e1] bg-white text-[#087e68] disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" size={19} />
            </button>
          </div>
        )}
      </div>
      <div
        aria-live="polite"
        className="grid overflow-hidden rounded-2xl border border-[#dce9e1] bg-[#e8f3ec] sm:grid-cols-[2fr_1fr]"
      >
        <div className="flex flex-col items-start justify-center gap-3 p-5 sm:p-7">
          <h3 className="text-xl font-black text-[#173a30]">
            {promotion.title}
          </h3>
          <p className="text-sm leading-7">{promotion.description}</p>
          <Link
            href={promotion.href}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087e68] px-4 text-sm font-semibold text-white"
          >
            {promotion.actionLabel}
            <ChevronLeft aria-hidden="true" size={17} />
          </Link>
        </div>
        <div className="relative aspect-[2/1] bg-[#e4e5e6] sm:aspect-auto sm:min-h-44">
          <StoreProductImage image={promotion.image} />
        </div>
      </div>
    </section>
  );
}
