import type { NextRequest } from "next/server";
import { placePendingOrder } from "@/lib/infrastructure/container";
import { isGuestOrderSubmissionEnabled } from "@/lib/infrastructure/env";
import { resolveCartRequest } from "@/lib/presentation/http/cart/resolveCartRequest";
import { submitGuestOrderHandler } from "@/lib/presentation/http/order/submitGuestOrder";

export function POST(request: NextRequest) {
  return submitGuestOrderHandler(
    request,
    isGuestOrderSubmissionEnabled(),
    placePendingOrder,
    resolveCartRequest,
  );
}
