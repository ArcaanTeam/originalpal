import { asc, eq } from "drizzle-orm";
import "server-only";
import type { DeliveryRateSettings } from "@/lib/application/usecase/shipping/manageDeliveryRates";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { deliveryRates } from "@/lib/infrastructure/persistence/drizzle/schema";

export function listActiveDeliveryRates(db: DbExecutor = getDb()) {
  return db
    .select()
    .from(deliveryRates)
    .where(eq(deliveryRates.active, true))
    .orderBy(asc(deliveryRates.method), asc(deliveryRates.id));
}

export function listDeliveryRates() {
  return getDb()
    .select()
    .from(deliveryRates)
    .orderBy(
      asc(deliveryRates.method),
      asc(deliveryRates.province),
      asc(deliveryRates.city),
    );
}

export async function upsertDeliveryRate(
  rate: DeliveryRateSettings & { id: string },
) {
  const { label, priceToman, freeAtToman, etaDays, active } = rate;
  await getDb()
    .insert(deliveryRates)
    .values(rate)
    .onConflictDoUpdate({
      target: [
        deliveryRates.method,
        deliveryRates.province,
        deliveryRates.city,
      ],
      set: { label, priceToman, freeAtToman, etaDays, active },
    });
}
