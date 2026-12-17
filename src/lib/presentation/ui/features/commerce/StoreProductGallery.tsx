"use client";

import { useRef, useState, type KeyboardEvent } from "react";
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

  const thumbnails = useRef<HTMLUListElement>(null);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const rtl =
      thumbnails.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
    let next: number;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = images.length - 1;
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const forward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
        next = (index + (forward ? 1 : -1) + images.length) % images.length;
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    select(images[next].url);
    thumbnails.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
        <StoreProductImage
          eager
          sizes="(min-width: 1280px) 540px, (min-width: 768px) 45vw, 92vw"
          image={current}
        />
      </div>
      {images.length > 1 && (
        <ul ref={thumbnails} className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                aria-label={image.alt}
                aria-pressed={current?.url === image.url}
                onClick={() => select(image.url)}
                onKeyDown={(event) => navigate(event, index)}
                className="relative block size-16 overflow-hidden rounded-lg border border-[#dce9e1] focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-[#087e68] aria-pressed:ring-1 aria-pressed:ring-[#087e68]"
              >
                <StoreProductImage sizes="64px" image={{ ...image, alt: "" }} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
