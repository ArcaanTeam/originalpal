import { ChevronLeft } from "lucide-react";
import { listStoreCatalogPage } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreDealCountdown from "./StoreDealCountdown";
import Link from "./StoreLink";
import StoreProductCards from "./StoreProductCards";
import { loadStoreCatalogCards } from "./loadStoreProductCards";

export default async function StoreHomeCatalogRail({
  kind,
  featured = false,
}: {
  kind: "offers" | "popular";
  featured?: boolean;
}) {
  const offers = kind === "offers";
  const { items, nextDeal } = await listStoreCatalogPage({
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
      className={
        featured && offers
          ? "mt-8 space-y-4 rounded-2xl bg-[#191e29] p-4 text-white sm:p-6"
          : "mt-8 space-y-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`home-${kind}-title`} className="text-lg font-black">
          {offers
            ? labels.deals
            : featured
              ? labels.recommendedProducts
              : labels.bestSellers}
        </h2>
        {featured && nextDeal && (
          <StoreDealCountdown
            key={nextDeal.endsAt.toISOString()}
            remainingMs={nextDeal.remainingMs}
            label={labels.dealsRemaining}
            ended={labels.dealEnded}
            daysLabel={labels.dealsDays}
            compact
          />
        )}
        <Link
          href={offers ? "/store/deals" : "/store/products?sort=best-selling"}
          className={
            featured && offers
              ? "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#f7bb45] hover:underline"
              : "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#087e68] hover:underline"
          }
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
        rail={featured}
      />
    </section>
  );
}
