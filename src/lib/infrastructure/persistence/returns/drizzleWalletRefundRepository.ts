import { and, eq, lt, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import "server-only";
import type {
  WalletRefundBasis,
  WalletRefundRepository,
} from "@/lib/application/port/returns";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  couponRedemptions,
  orderLines,
  orders,
  paymentReceipts,
  returnRequests,
  walletEntries,
  wallets,
} from "@/lib/infrastructure/persistence/drizzle/schema";

const preceding = alias(orderLines, "preceding_lines");

export class DrizzleWalletRefundRepository implements WalletRefundRepository {
  constructor(private readonly db: DbExecutor) {}

  async findRefundBasis(id: string): Promise<WalletRefundBasis | null> {
    const precedingTotal = this.db
      .select({
        total: sql`coalesce(sum(${preceding.priceToman}::numeric * ${preceding.quantity}), 0)`,
      })
      .from(preceding)
      .where(
        and(
          eq(preceding.orderId, returnRequests.orderId),
          lt(preceding.variantId, returnRequests.variantId),
        ),
      );
    const [row] = await this.db
      .select({
        customerId: orders.customerId,
        status: returnRequests.status,
        quantity: returnRequests.quantity,
        priceToman: orderLines.priceToman,
        precedingItemsToman: sql<string>`(${precedingTotal})::text`,
        itemsTotalToman: orders.itemsTotalToman,
        itemsDiscountToman: sql<string>`coalesce(${couponRedemptions.itemsDiscountToman}, 0)::text`,
        payableToman: orders.payableToman,
        paidToman: sql<string | null>`case
        when ${orders.discountToman} = coalesce(${couponRedemptions.itemsDiscountToman}, 0) + coalesce(${couponRedemptions.shippingDiscountToman}, 0)
        then ${paymentReceipts.amountToman}::text
        else null
      end`,
      })
      .from(returnRequests)
      .innerJoin(orders, eq(orders.id, returnRequests.orderId))
      .innerJoin(
        orderLines,
        and(
          eq(orderLines.orderId, returnRequests.orderId),
          eq(orderLines.variantId, returnRequests.variantId),
        ),
      )
      .leftJoin(
        couponRedemptions,
        eq(couponRedemptions.orderId, returnRequests.orderId),
      )
      .leftJoin(
        paymentReceipts,
        and(
          eq(paymentReceipts.orderId, returnRequests.orderId),
          eq(paymentReceipts.outcome, "applied"),
        ),
      )
      .where(eq(returnRequests.id, id));
    return row ?? null;
  }

  async creditRefund({
    returnId,
    actorId,
    customerId,
    amountToman,
  }: Parameters<WalletRefundRepository["creditRefund"]>[0]) {
    const [claimed] = await this.db
      .update(returnRequests)
      .set({ status: "refunded" })
      .where(
        and(
          eq(returnRequests.id, returnId),
          eq(returnRequests.status, "received"),
        ),
      )
      .returning({ id: returnRequests.id });
    if (!claimed) return false;

    const [wallet] = await this.db
      .insert(wallets)
      .values({ customerId, balanceToman: amountToman })
      .onConflictDoUpdate({
        target: wallets.customerId,
        set: {
          balanceToman: sql`${wallets.balanceToman} + excluded.balance_toman`,
        },
      })
      .returning({ balance: wallets.balanceToman });
    await this.db.insert(walletEntries).values({
      returnId,
      customerId,
      actorId,
      amountToman,
      balanceAfterToman: wallet.balance,
    });
    return true;
  }
}
