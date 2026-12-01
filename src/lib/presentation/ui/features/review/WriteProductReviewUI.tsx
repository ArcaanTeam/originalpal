import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import StoreProductImage, {
  type StoreProductImageView,
} from "@/lib/presentation/ui/features/commerce/StoreProductImage";

export default function WriteProductReviewUI({
  title,
  productName,
  cover,
  backLabel,
  backHref,
  form,
}: {
  title: string;
  productName: string;
  cover?: StoreProductImageView;
  backLabel: string;
  backHref: string;
  form: ReactNode;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-6 text-[#263630] sm:py-10">
      <div className="mx-auto max-w-xl space-y-4">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087e68] hover:underline"
        >
          <ArrowRight size={18} aria-hidden="true" />
          {backLabel}
        </Link>
        <section
          aria-labelledby="write-review-heading"
          className="rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8"
        >
          <h1 id="write-review-heading" className="text-2xl font-bold">
            {title}
          </h1>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#f7f8f6] p-2 text-sm text-[#58665f]">
            {cover && (
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                <StoreProductImage image={cover} />
              </div>
            )}
            <bdi>{productName}</bdi>
          </div>
          {form}
        </section>
      </div>
    </main>
  );
}
