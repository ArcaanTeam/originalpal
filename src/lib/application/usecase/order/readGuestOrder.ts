import "server-only";
import { notFound } from "@/lib/application/errors";
import type { OrderStatus } from "@/lib/domain/order/order";

export interface GuestOrderTracking {
  number: number;
  status: OrderStatus;
  payableToman: string;
  createdAt: Date;
  reservationExpiresAt: Date;
  carrier: string | null;
  trackingCode: string | null;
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
