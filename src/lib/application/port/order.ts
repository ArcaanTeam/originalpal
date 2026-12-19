import type {
  OrderAccess,
  OrderStatus,
  PendingOrderLine,
  ShippingAddressSnapshot,
  ShippingQuoteSnapshot,
} from "@/lib/domain/order/order";
import type { DeliveryRate } from "@/lib/domain/shipping/rates";
import type { CartRepository } from "./cart";
import type { AppliedCoupon, CheckoutCouponInput } from "./coupon";

export interface OrderSummary {
  customerId?: string | null;
  id: string;
  cartId: string;
  number: number;
  status: OrderStatus;
  payableToman: string;
  reservationExpiresAt: Date;
}

export interface PendingOrderInput {
  status?: "pending_payment" | "paid";
  discountToman?: string;
  customerId?: string;
  id: string;
  cartId: string;
  address: ShippingAddressSnapshot;
  shipping: ShippingQuoteSnapshot;
  itemsTotalToman: string;
  payableToman: string;
  lines: PendingOrderLine[];
  createdAt: Date;
  reservationExpiresAt: Date;
}

export interface CheckoutRepository extends Pick<
  CartRepository,
  "lockActiveCart" | "listLines"
> {
  quoteCheckoutCoupon(
    input: CheckoutCouponInput,
  ): Promise<AppliedCoupon | null>;
  saveCouponRedemption(
    orderId: string,
    customerId: string | undefined,
    coupon: AppliedCoupon,
    now: Date,
  ): Promise<void>;
  listActiveRates(): Promise<DeliveryRate[]>;
  findOrder(id: string): Promise<OrderSummary | null>;
  lockVariants(ids: string[]): Promise<boolean>;
  reserve(variantId: string, quantity: number): Promise<boolean>;
  consumeAvailable(variantId: string, quantity: number): Promise<boolean>;
  save(order: PendingOrderInput): Promise<OrderSummary | null>;
  clearCart(cartId: string): Promise<void>;
}

export interface ExpiringOrderRepository {
  lockDueOrder(id: string, cutoff: Date): Promise<boolean>;
  listReservedLines(
    id: string,
  ): Promise<{ variantId: string; quantity: number }[]>;
  lockVariants(ids: string[]): Promise<boolean>;
  release(variantId: string, quantity: number): Promise<boolean>;
  cancel(id: string, now: Date): Promise<void>;
}

export interface CancellableOrderRepository extends Omit<
  ExpiringOrderRepository,
  "lockDueOrder"
> {
  lockOwnedOrder(
    id: string,
    access: OrderAccess,
    now: Date,
  ): Promise<OrderStatus | null>;
}

export type OrderTransaction<TRepository> = <T>(
  operation: (repository: TRepository) => Promise<T>,
) => Promise<T>;

export interface AdminOrderRow {
  id: string;
  number: number;
  status: OrderStatus;
  payableToman: string;
  createdAt: Date;
  reservationExpiresAt: Date;
}

export type OrderDocumentLine = PendingOrderLine & {
  productId?: string;
  sku?: string;
  optionLabel?: string | null;
  imageUrl?: string | null;
};

export interface AdminOrderDetail extends AdminOrderRow {
  discountToman?: string;
  fulfillment: {
    status: OrderStatus;
    actorId: string;
    carrier: string | null;
    trackingCode: string | null;
    createdAt: Date;
  }[];
  payments: import("./payment").PaymentReceipt[];
  receiptDelivery: { attempts: number; deliveredAt: Date | null } | null;
  address: ShippingAddressSnapshot;
  shipping: ShippingQuoteSnapshot;
  itemsTotalToman: string;
  lines: OrderDocumentLine[];
}
