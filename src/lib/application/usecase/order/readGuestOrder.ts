import "server-only";
import { notFound } from "@/lib/application/errors";
import type { OrderDocumentLine } from "@/lib/application/port/order";
import type {
  OrderStatus,
  ShippingAddressSnapshot,
  ShippingQuoteSnapshot,
} from "@/lib/domain/order/order";

export interface GuestOrderTracking {
  number: number;
  status: OrderStatus;
  payableToman: string;
  createdAt: Date;
  reservationExpiresAt: Date;
  carrier: string | null;
  trackingCode: string | null;
  itemsTotalToman: string;
  discountToman: string;
  shipping: ShippingQuoteSnapshot;
  address: ShippingAddressSnapshot;
  lines: OrderDocumentLine[];
  fulfillment: { status: OrderStatus; createdAt: Date }[];
}

export function readGuestOrderUseCase(
  find: (cartId: string, id: string) => Promise<GuestOrderTracking | null>,
) {
  return async (cartId: string | undefined, id: string) => {
    const order = cartId ? await find(cartId, id) : null;
    if (!order) throw notFound("order_not_found", "order not found");
    return order;
  };
}
