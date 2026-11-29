import type { NextRequest } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { resolveCustomerCart } from "@/lib/infrastructure/persistence/cart/resolveCustomerCart";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { readGuestCartCookie } from "./guestCartCookie";

export type ResolveCartRequest = (
  request: NextRequest,
) => Promise<{ cartId?: string; customerId?: string }>;

export const resolveCartRequest: ResolveCartRequest = async (request) => {
  const token = parseCustomerSessionToken(
    request.cookies.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  return {
    customerId: customer?.id,
    cartId: await resolveCustomerCart(
      customer?.id,
      readGuestCartCookie(request),
    ),
  };
};
