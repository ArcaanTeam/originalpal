import type { CollectionRules } from "@/lib/application/collection/collection";
import { PRODUCT_STATUSES } from "@/lib/domain/entity/product";

export const adminProductCollectionRules = {
  sorts: [
    "display_id",
    "name",
    "sku",
    "slug",
    "price_toman",
    "status",
    "created_at",
  ],
  filters: { status: PRODUCT_STATUSES },
} satisfies CollectionRules;
