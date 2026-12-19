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
  const mobile = promotions
    .filter(({ device }) => device !== "desktop")
    .slice(0, 6);
  const desktop = promotions
    .filter(({ device }) => device !== "mobile")
    .slice(0, 6);
  if (!promotions.length) return children;
  const translations = getDictionary().promotions;
  return (
    <>
      <div className="md:hidden">
        {mobile.length ? (
          <StorePromotionCarousel
            promotions={mobile}
            translations={translations}
          />
        ) : (
          children
        )}
      </div>
      <div className="hidden md:block">
        {desktop.length ? (
          <StorePromotionCarousel
            promotions={desktop}
            translations={translations}
          />
        ) : (
          children
        )}
      </div>
    </>
  );
}
