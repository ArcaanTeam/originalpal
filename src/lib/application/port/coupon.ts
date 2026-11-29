import type { PendingOrderLine } from "@/lib/domain/order/order";

export interface AppliedCoupon {
  couponId: string;
  itemsDiscountToman: string;
  shippingDiscountToman: string;
  payableToman: string;
}

export interface CheckoutCouponInput {
  code?: string;
  customerId?: string;
  lines: readonly PendingOrderLine[];
  shippingToman: string;
  now: Date;
}
