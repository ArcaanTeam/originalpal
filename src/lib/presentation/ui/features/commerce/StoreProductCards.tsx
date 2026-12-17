import { ChevronLeft } from "lucide-react";
import CompareLink from "@/lib/presentation/ui/features/compare/CompareLink";
import CompareToggle from "@/lib/presentation/ui/features/compare/CompareToggle";
import Link from "./StoreLink";
import StoreProductAvailability, {
  type StoreProductAvailabilityView,
} from "./StoreProductAvailability";
import StoreProductImage, {
  type StoreProductImageView,
} from "./StoreProductImage";

export interface StoreProductCardView {
  href: string;
  slug: string;
  name: string;
  description: string;
  image?: StoreProductImageView;
  priceLabel: string;
  listPriceLabel?: string;
  availability: StoreProductAvailabilityView;
}

interface StoreProductCardsProps {
  products: StoreProductCardView[];
  translations: { viewProduct: string };
  heading?: "h2" | "h3";
  showCompareLink?: boolean;
  rail?: boolean;
  prioritizeFirst?: boolean;
}

export default function StoreProductCards({
  products,
  translations,
  heading: Heading = "h2",
  showCompareLink = true,
  rail = false,
  prioritizeFirst = false,
}: StoreProductCardsProps) {
  return (
    <>
      {showCompareLink && <CompareLink />}
      <ul
        className={
          rail
            ? "relative grid auto-cols-[minmax(10rem,46%)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:auto-cols-[minmax(12rem,30%)] lg:auto-cols-[minmax(0,1fr)]"
            : "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
        }
      >
        {products.map((product, index) => (
          <li key={product.href} className="min-w-0">
            <article className="flex h-full flex-col rounded-2xl border border-[#eeece7] bg-white p-3 text-[#263630] sm:p-4">
              <div className="relative mb-3 grid aspect-[1.16/1] place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
                <StoreProductImage
                  eager={prioritizeFirst && index === 0}
                  image={product.image}
                />
              </div>
              <Heading className="line-clamp-2 text-sm leading-6 font-bold">
                {product.name}
              </Heading>
              {product.description && (
                <p className="mt-1 mb-2 line-clamp-2 text-xs leading-5 text-[#68756e]">
                  {product.description}
                </p>
              )}
              <p className="mt-auto pt-2 text-sm font-black tabular-nums">
                {product.priceLabel}
              </p>
              {product.listPriceLabel && (
                <del className="text-xs text-[#68756e]">
                  {product.listPriceLabel}
                </del>
              )}
              <div className="mt-2">
                <StoreProductAvailability availability={product.availability} />
              </div>
              <Link
                href={product.href}
                className="mt-3 flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[#eff6f2] px-2 text-center text-xs font-bold text-[#087e68] hover:bg-[#d6eee4]"
              >
                {translations.viewProduct}
                <span className="sr-only"> {product.name}</span>
                <ChevronLeft aria-hidden="true" className="size-3.5 shrink-0" />
              </Link>
              <CompareToggle slug={product.slug} name={product.name} />
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
