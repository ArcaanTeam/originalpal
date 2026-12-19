"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isBannerVideo } from "@/lib/domain/product/bannerVideo";
import Link from "./StoreLink";
import StoreProductImage, {
  type StoreProductImageView,
} from "./StoreProductImage";

interface PromotionView {
  id: string;
  device?: string;
  textColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  textPosition?: string;
  buttonPosition?: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  image: StoreProductImageView;
}

export default function StorePromotionCarousel({
  promotions,
  translations: t,
}: {
  promotions: readonly PromotionView[];
  translations: Record<"title" | "next" | "previous", string>;
}) {
  const [index, setIndex] = useState(0);
  const current = Math.min(index, promotions.length - 1);
  const promotion = promotions[current];
  if (!promotion) return null;

  const alignment = (position?: string) =>
    position === "end" ? "end" : position === "center" ? "center" : "start";
  return (
    <section
      aria-label={t.title}
      className="overflow-hidden rounded-2xl bg-[#191e29] text-white"
    >
      <div
        aria-live="polite"
        className="grid min-h-56 items-center gap-3 p-4 has-[figure]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:min-h-80 sm:gap-8 sm:p-8 lg:px-12 lg:has-[figure]:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]"
      >
        <div
          className="flex flex-col gap-3"
          style={{
            textAlign: alignment(promotion.textPosition),
            color: promotion.textColor,
          }}
        >
          <h1 className="text-xl leading-snug font-black sm:text-4xl">
            {promotion.title}
          </h1>
          <p className="text-xs leading-6 sm:text-sm">
            {promotion.description}
          </p>
          <Link
            href={promotion.href}
            style={{
              alignSelf: alignment(promotion.buttonPosition),
              backgroundColor: promotion.buttonColor,
              color: promotion.buttonTextColor,
            }}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-[#f7bb45] px-3 text-xs font-bold text-[#222831] sm:gap-2 sm:px-4 sm:text-sm"
          >
            {promotion.actionLabel}
            <ChevronLeft aria-hidden="true" size={17} />
          </Link>
        </div>
        {promotion.image.url && (
          <figure className="relative aspect-square overflow-hidden rounded-xl bg-[#e4e5e6]">
            {isBannerVideo(promotion.image.url) ? (
              <video
                key={promotion.image.url}
                src={promotion.image.url}
                controls
                playsInline
                preload="none"
                aria-label={promotion.title}
                className="size-full object-contain"
              />
            ) : (
              <StoreProductImage
                eager
                sizes="(min-width: 1024px) 270px, 38vw"
                image={promotion.image}
              />
            )}
          </figure>
        )}
      </div>
      {promotions.length > 1 && (
        <div className="flex justify-end gap-2 px-4 pb-4 sm:px-8 lg:px-12">
          <button
            type="button"
            aria-label={t.previous}
            disabled={current === 0}
            onClick={() => setIndex(current - 1)}
            className="grid size-11 place-items-center rounded-xl border border-white/40 text-white disabled:opacity-40"
          >
            <ChevronRight aria-hidden="true" size={19} />
          </button>
          <button
            type="button"
            aria-label={t.next}
            disabled={current === promotions.length - 1}
            onClick={() => setIndex(current + 1)}
            className="grid size-11 place-items-center rounded-xl border border-white/40 text-white disabled:opacity-40"
          >
            <ChevronLeft aria-hidden="true" size={19} />
          </button>
        </div>
      )}
    </section>
  );
}
