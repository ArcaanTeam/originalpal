import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { listStoreCatalogPage } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreProductCards from "./StoreProductCards";
import { loadStoreCatalogCards } from "./loadStoreProductCards";

export default async function StoreHomeCatalogRail({
  kind,
}: {
  kind: "offers" | "popular";
}) {
  const offers = kind === "offers";
  const { items } = await listStoreCatalogPage({
    dealsOnly: offers,
    bestSellersOnly: !offers,
    term: "",
    stockOnly: true,
    sort: offers ? "default" : "best-selling",
    page: 1,
    pageSize: 4,
  });
  if (!items.length) return null;
  const cards = await loadStoreCatalogCards(items);
  const labels = getDictionary().store;
  return (
    <section
      id={kind}
      aria-labelledby={`home-${kind}-title`}
      className="mt-10 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={`home-${kind}-title`} className="text-lg font-black">
          {offers ? labels.deals : labels.bestSellers}
        </h2>
        <Link
          href={offers ? "/store/deals" : "/store/products?sort=best-selling"}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#087e68] hover:underline"
        >
          {offers ? labels.allDeals : labels.allBestSellers}
          <ChevronLeft size={16} aria-hidden="true" />
        </Link>
      </div>
      <StoreProductCards
        products={cards}
        translations={labels}
        heading="h3"
        showCompareLink={false}
      />
    </section>
  );
}
