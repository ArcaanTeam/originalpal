import { and, desc, eq, sql } from "drizzle-orm";
import "server-only";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customerAddresses as addresses,
  customers,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function listCustomerAddresses(customerId: string) {
  return getDb()
    .select({
      id: addresses.id,
      label: addresses.label,
      isDefault: addresses.isDefault,
      address: addresses.address,
    })
    .from(addresses)
    .where(eq(addresses.customerId, customerId))
    .orderBy(
      desc(addresses.isDefault),
      desc(addresses.createdAt),
      desc(addresses.id),
    );
}

export async function saveCustomerAddress(
  customerId: string,
  id: string | null,
  label: string,
  address: ShippingAddressSnapshot,
) {
  if (id) {
    const [saved] = await getDb()
      .update(addresses)
      .set({ label, address })
      .where(and(eq(addresses.id, id), eq(addresses.customerId, customerId)))
      .returning({ id: addresses.id });
    return Boolean(saved);
  }
  return getDb().transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for("update");
    if (!customer) return false;
    const [{ count }] = await tx
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(addresses)
      .where(eq(addresses.customerId, customerId));
    if (count >= 20) return false;
    await tx
      .insert(addresses)
      .values({ customerId, label, address, isDefault: count === 0 });
    return true;
  });
}

export function removeCustomerAddress(customerId: string, id: string) {
  return getDb().transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for("update");
    if (!customer) return false;

    const [removed] = await tx
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.customerId, customerId)))
      .returning({ isDefault: addresses.isDefault });
    if (!removed) return false;
    if (removed.isDefault) {
      const [replacement] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(eq(addresses.customerId, customerId))
        .orderBy(desc(addresses.createdAt), desc(addresses.id))
        .limit(1);
      if (replacement) {
        await tx
          .update(addresses)
          .set({ isDefault: true })
          .where(eq(addresses.id, replacement.id));
      }
    }
    return true;
  });
}

export function setDefaultCustomerAddress(customerId: string, id: string) {
  return getDb().transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for("update");
    if (!customer) return false;

    const [target] = await tx
      .select({ id: addresses.id, isDefault: addresses.isDefault })
      .from(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.customerId, customerId)))
      .for("update");
    if (!target) return false;
    if (target.isDefault) return true;

    await tx
      .update(addresses)
      .set({ isDefault: false })
      .where(
        and(
          eq(addresses.customerId, customerId),
          eq(addresses.isDefault, true),
        ),
      );
    await tx
      .update(addresses)
      .set({ isDefault: true })
      .where(and(eq(addresses.customerId, customerId), eq(addresses.id, id)));
    return true;
  });
}
