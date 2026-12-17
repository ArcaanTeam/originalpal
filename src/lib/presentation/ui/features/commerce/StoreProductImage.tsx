import Image from "next/image";
import { ShoppingBag } from "lucide-react";

export interface StoreProductImageView {
  url: string;
  alt: string;
  title?: string | null;
}

export default function StoreProductImage({
  image,
  eager = false,
  sizes = "(min-width: 1280px) 280px, (min-width: 768px) 31vw, 46vw",
}: {
  image?: StoreProductImageView;
  eager?: boolean;
  sizes?: string;
}) {
  if (!image) {
    return (
      <ShoppingBag
        aria-hidden="true"
        className="size-12 sm:size-16"
        strokeWidth={1.2}
      />
    );
  }

  return (
    <Image
      src={image.url}
      alt={image.alt}
      title={image.title || undefined}
      fill
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      sizes={sizes}
      unoptimized={
        !/^\/(?:preview-products|api\/store\/catalog-media)\/[^/?#]+\.(?:webp|jpeg|png)$/i.test(
          image.url,
        )
      }
      referrerPolicy="no-referrer"
      className="object-contain"
    />
  );
}
