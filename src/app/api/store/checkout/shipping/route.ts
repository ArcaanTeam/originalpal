import type { NextRequest } from "next/server";
import { quoteGuestDelivery } from "@/lib/infrastructure/container";
import { resolveCartRequest } from "@/lib/presentation/http/cart/resolveCartRequest";
import { handleDeliveryQuote } from "@/lib/presentation/http/shipping/checkoutQuote";

export function POST(request: NextRequest) {
  return handleDeliveryQuote(request, quoteGuestDelivery, resolveCartRequest);
}
