import { listFeaturedStoreBrands } from "@/lib/infrastructure/persistence/product/readStoreBrands";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreBrandRailUI from "./StoreBrandRailUI";

export default async function StoreBrandRail() {
  return (
    <StoreBrandRailUI
      title={getDictionary().store.featuredBrands}
      brands={await listFeaturedStoreBrands()}
    />
  );
}
