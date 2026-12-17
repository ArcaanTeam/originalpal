import { getImageProps } from "next/image";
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

  const optimized =
    /^\/(?:preview-products|api\/store\/catalog-media)\/[^/?#]+\.(?:webp|jpeg|png)$/i.test(
      image.url,
    );
  const { props } = getImageProps({
    src: image.url,
    alt: image.alt,
    title: image.title || undefined,
    fill: true,
    loading: eager ? "eager" : "lazy",
    fetchPriority: eager ? "high" : undefined,
    decoding: eager && optimized ? "sync" : "async",
    sizes,
    unoptimized: !optimized,
    referrerPolicy: "no-referrer",
    className: "object-contain",
  });
  // Next generates the responsive URLs. Static cards need no image component hydration.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={image.alt} />;
}
