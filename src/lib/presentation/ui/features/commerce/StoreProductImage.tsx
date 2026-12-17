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
}: {
  image?: StoreProductImageView;
  eager?: boolean;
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
      unoptimized
      referrerPolicy="no-referrer"
      className="object-contain"
    />
  );
}
