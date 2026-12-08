import { and, count, desc, eq, gte, lt, ne, sql } from "drizzle-orm";
import "server-only";
import type { AdminDashboardSnapshot } from "@/lib/application/port/adminDashboard";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  orders,
  paymentReceipts,
  supportTickets,
} from "@/lib/infrastructure/persistence/drizzle/schema";

const week = 7 * 24 * 60 * 60 * 1000;

export async function readDashboardSnapshot(
  db: DbExecutor,
  now: Date,
): Promise<AdminDashboardSnapshot> {
  const since = new Date(now.getTime() - week);
  const [[orderCount], [payments], [newCustomers], [tickets], recentOrders] =
    await Promise.all([
      db
        .select({ value: count() })
        .from(orders)
        .where(and(gte(orders.createdAt, since), lt(orders.createdAt, now))),
      db
        .select({
          value: sql<string>`coalesce(sum(${paymentReceipts.amountToman}), 0)::text`,
        })
        .from(paymentReceipts)
        .where(
          and(
            eq(paymentReceipts.outcome, "applied"),
            gte(paymentReceipts.recordedAt, since),
            lt(paymentReceipts.recordedAt, now),
          ),
        ),
      db
        .select({ value: count() })
        .from(customers)
        .where(
          and(gte(customers.createdAt, since), lt(customers.createdAt, now)),
        ),
      db
        .select({ value: count() })
        .from(supportTickets)
        .where(ne(supportTickets.status, "closed")),
      db
        .select({
          id: orders.id,
          number: orders.number,
          status: orders.status,
          payableToman: orders.payableToman,
          createdAt: orders.createdAt,
        })
        .from(orders)
        .orderBy(desc(orders.createdAt), desc(orders.number))
        .limit(5),
    ]);
  return {
    orderCount: orderCount.value,
    appliedPaymentToman: payments.value,
    newCustomerCount: newCustomers.value,
    openTicketCount: tickets.value,
    recentOrders,
  };
}

export function readAdminDashboard(now = new Date()) {
  return getDb().transaction((db) => readDashboardSnapshot(db, now), {
    isolationLevel: "repeatable read",
    accessMode: "read only",
  });
}
