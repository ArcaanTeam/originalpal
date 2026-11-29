import type { NextRequest } from "next/server";
import { notFound } from "@/lib/application/errors";
import type { OrderAccess } from "@/lib/domain/order/order";
import { readGuestCartCookie } from "@/lib/presentation/http/cart/guestCartCookie";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";

export type ReadPaymentCustomer = (
  token: string,
) => Promise<{ id: string } | null>;

export async function readPaymentAccess(
  request: NextRequest,
  readCustomer: ReadPaymentCustomer,
): Promise<OrderAccess> {
  const cartId = readGuestCartCookie(request);
  const token = parseCustomerSessionToken(
    request.cookies.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomer(token) : null;
  if (!cartId && !customer)
    throw notFound("order_not_found", "order not found");
  return { cartId, customerId: customer?.id };
}
