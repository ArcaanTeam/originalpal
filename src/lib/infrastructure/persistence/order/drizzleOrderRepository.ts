import { count } from "drizzle-orm";
import {
  and,
  asc,
  desc,
  eq,
  exists,
  gt,
  inArray,
  isNull,
  lt,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import "server-only";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type {
  AppliedCoupon,
  CheckoutCouponInput,
} from "@/lib/application/port/coupon";
import type {
  AdminOrderDetail,
  CheckoutRepository,
  ExpiringOrderRepository,
  PendingOrderInput,
} from "@/lib/application/port/order";
import type {
  PaymentReceipt,
  PaymentSettlementRepository,
} from "@/lib/application/port/payment";
import type { FulfillmentRepository } from "@/lib/application/usecase/order/advanceFulfillment";
import type { OrderAccess, OrderStatus } from "@/lib/domain/order/order";
import { DrizzleCartRepository } from "@/lib/infrastructure/persistence/cart/drizzleCartRepository";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import {
  cartLines,
  carts,
  couponRedemptions,
  fulfillmentEvents,
  orderLines,
  orderNotificationOutbox,
  paymentReceipts,
  orders,
  products,
  productGalleryImages,
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { quoteCheckoutCoupon } from "@/lib/infrastructure/persistence/pricing/quoteCheckoutCoupon";
import { listActiveDeliveryRates } from "@/lib/infrastructure/persistence/shipping/drizzleDeliveryRates";

const orderSummary = {
  id: orders.id,
  cartId: orders.cartId,
  customerId: orders.customerId,
  number: orders.number,
  status: orders.status,
  payableToman: orders.payableToman,
  reservationExpiresAt: orders.reservationExpiresAt,
};

const adminSummary = {
  id: orders.id,
  number: orders.number,
  status: orders.status,
  payableToman: orders.payableToman,
  createdAt: orders.createdAt,
  reservationExpiresAt: orders.reservationExpiresAt,
};

export class DrizzleOrderRepository
  implements
    CheckoutRepository,
    ExpiringOrderRepository,
    PaymentSettlementRepository
{
  private readonly carts: DrizzleCartRepository;

  constructor(private readonly db: DbExecutor) {
    this.carts = new DrizzleCartRepository(db);
  }

  lockActiveCart(cartId: string, now: Date) {
    return this.carts.lockActiveCart(cartId, now);
  }

  listLines(cartId: string, now: Date) {
    return this.carts.listLines(cartId, now);
  }

  fulfillmentWriter(): FulfillmentRepository {
    return {
      lockStatus: async (id) =>
        (await this.lockPaymentOrder(id))?.status ?? null,
      save: async (event) => {
        await this.db.insert(fulfillmentEvents).values(event);
        await this.db
          .update(orders)
          .set({ status: event.status, updatedAt: event.createdAt })
          .where(eq(orders.id, event.orderId));
      },
    };
  }

  quoteCheckoutCoupon(input: CheckoutCouponInput) {
    return quoteCheckoutCoupon(this.db, input, true);
  }

  async saveCouponRedemption(
    orderId: string,
    customerId: string | undefined,
    coupon: AppliedCoupon,
    now: Date,
  ) {
    const { couponId, itemsDiscountToman, shippingDiscountToman } = coupon;
    await this.db.insert(couponRedemptions).values({
      orderId,
      customerId,
      couponId,
      itemsDiscountToman,
      shippingDiscountToman,
      createdAt: now,
    });
  }

  listActiveRates() {
    return listActiveDeliveryRates(this.db);
  }

  async archiveForStaff(id: string) {
    const [order] = await this.db
      .update(orders)
      .set({ staffArchivedAt: new Date() })
      .where(
        and(
          eq(orders.id, id),
          isNull(orders.staffArchivedAt),
          inArray(orders.status, ["cancelled", "delivered"]),
        ),
      )
      .returning({ id: orders.id });
    return Boolean(order);
  }

  async pageForStaff(query: CollectionQuery, before?: number) {
    const clause = sqlCollectionClause(query, {
      id: orders.id,
      fallbackOrder: desc(orders.number),
      search: [orders.number],
      fields: {
        number: orders.number,
        status: orders.status,
        total: orders.payableToman,
        date: orders.createdAt,
      },
    });
    const where = and(
      clause.where,
      isNull(orders.staffArchivedAt),
      before === undefined ? undefined : lt(orders.number, before),
    );
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(orders)
      .where(where);
    return pageSqlCollection(query, total, (offset, limit) =>
      this.db
        .select(adminSummary)
        .from(orders)
        .where(where)
        .orderBy(...clause.orderBy)
        .offset(offset)
        .limit(limit),
    );
  }

  listAdminOrders(before: number | undefined, limit: number) {
    return this.db
      .select(adminSummary)
      .from(orders)
      .where(
        and(
          isNull(orders.staffArchivedAt),
          before === undefined ? undefined : lt(orders.number, before),
        ),
      )
      .orderBy(desc(orders.number))
      .limit(limit);
  }

  listCustomerOrders(
    customerId: string,
    before?: number,
    status?: OrderStatus,
    limit = DEFAULT_PAGE_SIZE + 1,
  ) {
    return this.db
      .select(adminSummary)
      .from(orders)
      .where(
        and(
          eq(orders.customerId, customerId),
          status ? eq(orders.status, status) : undefined,
          before === undefined ? undefined : lt(orders.number, before),
        ),
      )
      .orderBy(desc(orders.number))
      .limit(limit);
  }

  findCustomerOrder(customerId: string, id: string) {
    return this.findTrackingOrder(id, eq(orders.customerId, customerId));
  }

  findGuestOrder(cartId: string, id: string, now: Date) {
    return this.findTrackingOrder(
      id,
      and(
        eq(orders.cartId, cartId),
        isNull(orders.customerId),
        gt(carts.expiresAt, now),
      )!,
    );
  }

  private async findTrackingOrder(id: string, ownership: SQL) {
    const [row] = await this.db
      .select({
        number: orders.number,
        status: orders.status,
        payableToman: orders.payableToman,
        itemsTotalToman: orders.itemsTotalToman,
        discountToman: orders.discountToman,
        address: orders.address,
        shipping: orders.shipping,
        createdAt: orders.createdAt,
        reservationExpiresAt: orders.reservationExpiresAt,
      })
      .from(orders)
      .leftJoin(carts, eq(carts.id, orders.cartId))
      .where(and(eq(orders.id, id), ownership));
    if (!row) return null;
    const [lines, fulfillment] = await Promise.all([
      this.readOrderLines(id),
      this.db
        .select({
          status: fulfillmentEvents.status,
          createdAt: fulfillmentEvents.createdAt,
          carrier: fulfillmentEvents.carrier,
          trackingCode: fulfillmentEvents.trackingCode,
        })
        .from(fulfillmentEvents)
        .where(eq(fulfillmentEvents.orderId, id))
        .orderBy(asc(fulfillmentEvents.createdAt)),
    ]);
    const shipment = fulfillment.find((event) => event.status === "shipped");
    return {
      ...row,
      lines,
      carrier: shipment?.carrier ?? null,
      trackingCode: shipment?.trackingCode ?? null,
      fulfillment: fulfillment.map(({ status, createdAt }) => ({
        status,
        createdAt,
      })),
    };
  }

  async findAppliedPayment(orderId: string) {
    const [payment] = await this.db
      .select({
        reference: paymentReceipts.reference,
        provider: paymentReceipts.provider,
        recordedAt: paymentReceipts.recordedAt,
        amountToman: paymentReceipts.amountToman,
      })
      .from(paymentReceipts)
      .where(
        and(
          eq(paymentReceipts.orderId, orderId),
          eq(paymentReceipts.outcome, "applied"),
        ),
      )
      .limit(1);
    return payment ?? null;
  }

  async findAdminOrder(id: string): Promise<AdminOrderDetail | null> {
    const [order] = await this.db
      .select({
        ...adminSummary,
        discountToman: orders.discountToman,
        address: orders.address,
        shipping: orders.shipping,
        itemsTotalToman: orders.itemsTotalToman,
        receiptDelivery: {
          attempts: orderNotificationOutbox.deliveryAttempts,
          deliveredAt: orderNotificationOutbox.deliveredAt,
        },
      })
      .from(orders)
      .leftJoin(
        orderNotificationOutbox,
        and(
          eq(orderNotificationOutbox.orderId, orders.id),
          eq(orderNotificationOutbox.kind, "payment_receipt"),
        ),
      )
      .where(eq(orders.id, id));
    if (!order) return null;
    const lines = await this.readOrderLines(id);
    const payments = await this.db
      .select()
      .from(paymentReceipts)
      .where(eq(paymentReceipts.orderId, id))
      .orderBy(desc(paymentReceipts.recordedAt));
    const fulfillment = await this.db
      .select()
      .from(fulfillmentEvents)
      .where(eq(fulfillmentEvents.orderId, id))
      .orderBy(asc(fulfillmentEvents.createdAt));
    return { ...order, lines, payments, fulfillment };
  }

  private readOrderLines(id: string) {
    return this.db
      .select({
        variantId: orderLines.variantId,
        productId: products.id,
        sku: productVariants.sku,
        optionLabel: sql<
          string | null
        >`nullif(coalesce(${orderLines.optionLabel}, ${productVariants.optionLabel}), '')`,
        imageUrl: sql<string | null>`coalesce(${products.imageUrl}, (
          select ${productGalleryImages.url} from ${productGalleryImages}
          where ${productGalleryImages.productId} = ${products.id}
          order by ${productGalleryImages.position} limit 1
        ))`,
        name: orderLines.name,
        slug: orderLines.slug,
        quantity: orderLines.quantity,
        priceToman: orderLines.priceToman,
      })
      .from(orderLines)
      .innerJoin(productVariants, eq(orderLines.variantId, productVariants.id))
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(eq(orderLines.orderId, id))
      .orderBy(asc(orderLines.variantId));
  }

  async findOrder(id: string) {
    const [row] = await this.db
      .select(orderSummary)
      .from(orders)
      .where(eq(orders.id, id));
    return row ?? null;
  }

  async lockVariants(ids: string[]) {
    if (ids.length === 0) return true;
    // Match the inventory adjustment lock, in UUID order for multi-line orders.
    const rows = await this.db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(inArray(productVariants.id, ids))
      .orderBy(asc(productVariants.id))
      .for("no key update");
    return rows.length === ids.length;
  }

  reserve(variantId: string, quantity: number) {
    return this.commitAvailable(variantId, quantity, false);
  }

  consumeAvailable(variantId: string, quantity: number) {
    return this.commitAvailable(variantId, quantity, true);
  }

  private async commitAvailable(
    variantId: string,
    quantity: number,
    consume: boolean,
  ) {
    const [row] = await this.db
      .update(stockItems)
      .set(
        consume
          ? { onHand: sql`${stockItems.onHand} - ${quantity}` }
          : { reserved: sql`${stockItems.reserved} + ${quantity}` },
      )
      .where(
        and(
          eq(stockItems.variantId, variantId),
          sql`${stockItems.onHand} - ${stockItems.reserved} >= ${quantity}`,
        ),
      )
      .returning({ id: stockItems.variantId });
    return Boolean(row);
  }

  async release(variantId: string, quantity: number) {
    const [row] = await this.db
      .update(stockItems)
      .set({ reserved: sql`${stockItems.reserved} - ${quantity}` })
      .where(
        and(
          eq(stockItems.variantId, variantId),
          sql`${stockItems.reserved} >= ${quantity}`,
        ),
      )
      .returning({ id: stockItems.variantId });
    return Boolean(row);
  }

  async save(order: PendingOrderInput) {
    const { lines, ...snapshot } = order;
    const [saved] = await this.db
      .insert(orders)
      .values({ ...snapshot, updatedAt: snapshot.createdAt })
      .onConflictDoNothing({ target: orders.id })
      .returning(orderSummary);
    if (!saved) return null;
    await this.db.insert(orderLines).values(
      lines.map((line) => ({
        ...line,
        orderId: order.id,
        optionLabel: sql`(SELECT coalesce(${productVariants.optionLabel}, '') FROM ${productVariants} WHERE ${productVariants.id} = ${line.variantId})`,
      })),
    );
    return saved;
  }

  async clearCart(cartId: string) {
    await this.db.delete(cartLines).where(eq(cartLines.cartId, cartId));
  }

  async listDueOrderIds(cutoff: Date, limit: number) {
    const rows = await this.db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.status, "pending_payment"),
          lte(orders.reservationExpiresAt, cutoff),
        ),
      )
      .orderBy(asc(orders.reservationExpiresAt), asc(orders.id))
      .limit(limit);
    return rows.map(({ id }) => id);
  }

  async lockPaymentOrder(id: string) {
    const [row] = await this.db
      .select({
        status: orders.status,
        payableToman: orders.payableToman,
        reservationExpiresAt: orders.reservationExpiresAt,
      })
      .from(orders)
      .where(eq(orders.id, id))
      .for("no key update");
    return row ?? null;
  }

  async findReceipt(provider: string, reference: string) {
    const [row] = await this.db
      .select()
      .from(paymentReceipts)
      .where(
        and(
          eq(paymentReceipts.provider, provider),
          eq(paymentReceipts.reference, reference),
        ),
      );
    return row ?? null;
  }

  async saveReceipt(receipt: PaymentReceipt) {
    const [row] = await this.db
      .insert(paymentReceipts)
      .values(receipt)
      .onConflictDoNothing({
        target: [paymentReceipts.provider, paymentReceipts.reference],
      })
      .returning({ reference: paymentReceipts.reference });
    return Boolean(row);
  }

  async consumeReserved(variantId: string, quantity: number) {
    const [row] = await this.db
      .update(stockItems)
      .set({
        reserved: sql`${stockItems.reserved} - ${quantity}`,
        onHand: sql`${stockItems.onHand} - ${quantity}`,
      })
      .where(
        and(
          eq(stockItems.variantId, variantId),
          sql`${stockItems.reserved} >= ${quantity}`,
        ),
      )
      .returning({ id: stockItems.variantId });
    return Boolean(row);
  }

  async markPaid(id: string, now: Date) {
    await this.db
      .update(orders)
      .set({ status: "paid", updatedAt: now })
      .where(eq(orders.id, id));
  }

  async enqueuePaymentReceipt(orderId: string, now: Date): Promise<void> {
    await this.db.insert(orderNotificationOutbox).values({
      orderId,
      kind: "payment_receipt",
      createdAt: now,
    });
  }

  private ownedOrder({ cartId, customerId }: OrderAccess, now: Date) {
    const activeCart = cartId
      ? this.db
          .select({ id: carts.id })
          .from(carts)
          .where(and(eq(carts.id, cartId), gt(carts.expiresAt, now)))
      : undefined;
    return or(
      customerId ? eq(orders.customerId, customerId) : undefined,
      cartId && activeCart
        ? and(
            eq(orders.cartId, cartId),
            isNull(orders.customerId),
            exists(activeCart),
          )
        : undefined,
    );
  }

  async lockOwnedOrder(id: string, access: OrderAccess, now: Date) {
    const ownership = this.ownedOrder(access, now);
    if (!ownership) return null;
    const [row] = await this.db
      .select({ status: orders.status })
      .from(orders)
      .where(and(eq(orders.id, id), ownership))
      .for("no key update");
    return row?.status ?? null;
  }

  async listRecoverableOrders(access: OrderAccess, now: Date) {
    const ownership = this.ownedOrder(access, now);
    if (!ownership) return [];
    return this.db
      .select({
        id: orders.id,
        number: orders.number,
        expiresAt: orders.reservationExpiresAt,
      })
      .from(orders)
      .where(
        and(
          ownership,
          eq(orders.status, "pending_payment"),
          gt(orders.reservationExpiresAt, now),
        ),
      )
      .orderBy(desc(orders.createdAt), desc(orders.number))
      .limit(3);
  }

  async lockDueOrder(id: string, cutoff: Date) {
    const [row] = await this.db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.id, id),
          eq(orders.status, "pending_payment"),
          lte(orders.reservationExpiresAt, cutoff),
        ),
      )
      .for("no key update");
    return Boolean(row);
  }

  listReservedLines(orderId: string) {
    return this.db
      .select({
        variantId: orderLines.variantId,
        quantity: orderLines.quantity,
      })
      .from(orderLines)
      .where(eq(orderLines.orderId, orderId));
  }

  async cancel(id: string, now: Date) {
    await this.db
      .update(orders)
      .set({ status: "cancelled", updatedAt: now })
      .where(eq(orders.id, id));
  }
}
