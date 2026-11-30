"use client";

import { useState } from "react";
import StoreProductImage, {
  type StoreProductImageView,
} from "./StoreProductImage";

export default function StoreProductGallery({
  images,
}: {
  images: readonly StoreProductImageView[];
}) {
  const [selected, select] = useState<string>();
  const current = images.find(({ url }) => url === selected) ?? images[0];

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
        <StoreProductImage image={current} />
      </div>
      {images.length > 1 && (
        <ul className="flex flex-wrap gap-2">
          {images.map((image) => (
            <li key={image.url}>
              <button
                type="button"
                aria-label={image.alt}
                aria-pressed={current?.url === image.url}
                onClick={() => select(image.url)}
                className="relative block size-16 overflow-hidden rounded-lg border border-[#dce9e1] focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-[#087e68] aria-pressed:ring-1 aria-pressed:ring-[#087e68]"
              >
                <StoreProductImage image={{ ...image, alt: "" }} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
