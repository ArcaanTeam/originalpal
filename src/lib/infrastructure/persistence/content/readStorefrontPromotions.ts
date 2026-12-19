import { and, asc, eq, isNull, or, sql } from "drizzle-orm";
import "server-only";
import type { StorefrontPromotion } from "@/lib/application/port/storefront-promotion";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { storefrontPromotions as promotions } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readStorefrontPromotions(): Promise<
  StorefrontPromotion[]
> {
  const rows = await getDb()
    .select({
      id: promotions.id,
      device: promotions.device,
      textColor: promotions.textColor,
      buttonColor: promotions.buttonColor,
      buttonTextColor: promotions.buttonTextColor,
      textPosition: promotions.textPosition,
      buttonPosition: promotions.buttonPosition,
      title: promotions.title,
      description: promotions.description,
      actionLabel: promotions.actionLabel,
      href: promotions.href,
      image: { url: promotions.imageUrl, alt: promotions.imageAlt },
    })
    .from(promotions)
    .where(
      and(
        eq(promotions.enabled, true),
        or(
          isNull(promotions.startsAt),
          sql`${promotions.startsAt} <= CURRENT_TIMESTAMP`,
        ),
        or(
          isNull(promotions.endsAt),
          sql`${promotions.endsAt} > CURRENT_TIMESTAMP`,
        ),
      ),
    )
    .orderBy(asc(promotions.position), asc(promotions.id));
  return rows.filter(({ href }) => {
    const target = URL.parse(href, "https://storefront.invalid");
    return (
      href.startsWith("/") &&
      target?.origin === "https://storefront.invalid" &&
      (target.pathname === "/store" || target.pathname.startsWith("/store/"))
    );
  });
}
