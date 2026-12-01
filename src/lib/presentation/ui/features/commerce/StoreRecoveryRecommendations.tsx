import { connection } from "next/server";
import { listStoreCatalogPage } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreProductCards from "./StoreProductCards";
import { loadStoreCatalogCards } from "./loadStoreProductCards";

async function loadRecommendations() {
  try {
    const { items } = await listStoreCatalogPage({
      bestSellersOnly: true,
      stockOnly: true,
      term: "",
      sort: "best-selling",
      page: 1,
      pageSize: 4,
    });
    return await loadStoreCatalogCards(items);
  } catch {
    // Recovery links must remain usable when the catalog is unavailable.
    return [];
  }
}

export default async function StoreRecoveryRecommendations() {
  await connection();
  const products = await loadRecommendations();
  if (!products.length) return null;
  const labels = getDictionary().store;
  return (
    <section
      className="mt-10 space-y-4 md:mt-14"
      aria-labelledby="recovery-products"
    >
      <h2 id="recovery-products" className="text-lg font-black">
        {labels.recommendedProducts}
      </h2>
      <StoreProductCards
        products={products}
        translations={labels}
        heading="h3"
        rail
        showCompareLink={false}
      />
    </section>
  );
}
