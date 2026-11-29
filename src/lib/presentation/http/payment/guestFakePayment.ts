import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid } from "@/lib/application/errors";
import type { PaymentReceiptOutcome } from "@/lib/application/port/payment";
import type { OrderAccess } from "@/lib/domain/order/order";
import { writeError } from "@/lib/presentation/http/errors";
import {
  readPaymentAccess,
  type ReadPaymentCustomer,
} from "./readPaymentAccess";

const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), orderId: z.uuidv4() }),
  z.object({ action: z.literal("confirm"), authority: z.uuidv4() }),
]);

interface Dependencies {
  start(
    orderId: string,
    access: OrderAccess,
  ): Promise<{ provider: string; authority: string }>;
  confirm(
    authority: string,
    access: OrderAccess,
  ): Promise<PaymentReceiptOutcome | null>;
}

const headers = { "Cache-Control": "private, no-store" };

export async function guestFakePaymentHandler(
  request: NextRequest,
  enabled: boolean,
  { start, confirm }: Dependencies,
  readCustomer: ReadPaymentCustomer,
) {
  if (!enabled) return new Response(null, { status: 404, headers });
  try {
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      throw invalid(
        "invalid_payment_request",
        "expected a same-site JSON payment request",
      );
    }
    const access = await readPaymentAccess(request, readCustomer);

    const parsed = command.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("invalid_payment_request", "invalid payment request");

    if (parsed.data.action === "start") {
      return Response.json(await start(parsed.data.orderId, access), {
        headers,
      });
    }
    return Response.json(
      { outcome: await confirm(parsed.data.authority, access) },
      { headers },
    );
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
