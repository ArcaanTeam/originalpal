import { readStorefrontPromotions } from "@/lib/infrastructure/persistence/content/readStorefrontPromotions";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StorePromotionCarousel from "./StorePromotionCarousel";

export default async function StorePromotions() {
  return (
    <StorePromotionCarousel
      promotions={await readStorefrontPromotions()}
      translations={getDictionary().promotions}
    />
  );
}
