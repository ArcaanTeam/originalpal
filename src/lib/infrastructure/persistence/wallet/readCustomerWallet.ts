import { desc, eq, sql } from "drizzle-orm";
import "server-only";
import type { CustomerWallet } from "@/lib/application/port/wallet";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orders,
  returnRequests,
  walletEntries,
  wallets,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readCustomerWallet(
  db: DbExecutor,
  customerId: string,
  offset: number,
  limit: number,
): Promise<CustomerWallet> {
  const credits = db
    .select({
      id: walletEntries.returnId,
      orderId: orders.id,
      orderNumber: orders.number,
      amountToman: walletEntries.amountToman,
      balanceAfterToman: walletEntries.balanceAfterToman,
      createdAt: walletEntries.createdAt,
    })
    .from(walletEntries)
    .innerJoin(returnRequests, eq(returnRequests.id, walletEntries.returnId))
    .innerJoin(orders, eq(orders.id, returnRequests.orderId))
    .where(eq(walletEntries.customerId, wallets.customerId))
    .orderBy(desc(walletEntries.createdAt), desc(walletEntries.returnId))
    .offset(offset)
    .limit(limit)
    .as("credits");

  // A single statement keeps the balance and its ledger page on the same snapshot.
  const rows = await db
    .select({
      balanceToman: wallets.balanceToman,
      credit: {
        id: credits.id,
        orderId: credits.orderId,
        orderNumber: credits.orderNumber,
        amountToman: credits.amountToman,
        balanceAfterToman: credits.balanceAfterToman,
        createdAt: credits.createdAt,
      },
    })
    .from(wallets)
    .leftJoinLateral(credits, sql`true`)
    .where(eq(wallets.customerId, customerId))
    .orderBy(desc(credits.createdAt), desc(credits.id));

  return {
    balanceToman: rows[0]?.balanceToman ?? "0",
    credits: rows.flatMap(({ credit }) => (credit ? [credit] : [])),
  };
}
