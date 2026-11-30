import type { ReactNode } from "react";
import { readStorefrontPromotions } from "@/lib/infrastructure/persistence/content/readStorefrontPromotions";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StorePromotionCarousel from "./StorePromotionCarousel";

export default async function StorePromotions({
  children,
}: {
  children: ReactNode;
}) {
  const promotions = await readStorefrontPromotions();
  if (!promotions.length) return children;
  return (
    <StorePromotionCarousel
      promotions={promotions}
      translations={getDictionary().promotions}
    />
  );
}
