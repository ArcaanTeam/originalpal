export interface ShippingAddressSnapshot {
  recipient: string;
  mobile: string;
  province: string;
  city: string;
  addressLine: string;
  postalCode: string;
}

export interface ShippingQuoteSnapshot {
  method: string;
  label: string;
  priceToman: string;
}

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface PendingOrderLine {
  variantId: string;
  name: string;
  slug: string;
  quantity: number;
  priceToman: number;
  listPriceToman?: number;
}

export interface OrderAccess {
  cartId?: string;
  customerId?: string;
}

export function canAccessOrder(
  order: { cartId: string; customerId?: string | null },
  access: OrderAccess,
): boolean {
  if (order.customerId) return order.customerId === access.customerId;
  return order.cartId === access.cartId;
}
