import Image from "next/image";
import { ShoppingBag } from "lucide-react";

export interface StoreProductImageView {
  url: string;
  alt: string;
}

export default function StoreProductImage({
  image,
}: {
  image?: StoreProductImageView;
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
      fill
      unoptimized
      referrerPolicy="no-referrer"
      className="object-contain"
    />
  );
}
