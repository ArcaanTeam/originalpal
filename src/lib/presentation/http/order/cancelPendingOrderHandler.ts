import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, notFound } from "@/lib/application/errors";
import type { OrderAccess } from "@/lib/domain/order/order";
import { writeError } from "@/lib/presentation/http/errors";
import {
  readPaymentAccess,
  type ReadPaymentCustomer,
} from "@/lib/presentation/http/payment/readPaymentAccess";

const headers = { "Cache-Control": "private, no-store" };

export async function cancelPendingOrderHandler(
  request: NextRequest,
  orderId: string,
  readCustomer: ReadPaymentCustomer,
  cancel: (id: string, access: OrderAccess) => Promise<void>,
) {
  try {
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    )
      throw invalid(
        "order_cancellation_invalid",
        "expected a same-site cancellation request",
      );
    if (!z.uuid().safeParse(orderId).success)
      throw notFound("order_not_found", "order not found");
    await cancel(orderId, await readPaymentAccess(request, readCustomer));
    return new Response(null, { status: 204, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
