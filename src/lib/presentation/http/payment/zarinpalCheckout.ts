import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, notFound } from "@/lib/application/errors";
import type { PaymentReceiptOutcome } from "@/lib/application/port/payment";
import type { OrderAccess } from "@/lib/domain/order/order";
import { writeError } from "@/lib/presentation/http/errors";
import { checkoutHref } from "./checkoutDestination";
import {
  readPaymentAccess,
  type ReadPaymentCustomer,
} from "./readPaymentAccess";

const headers = { "Cache-Control": "private, no-store" };
const checkout = z.object({ orderId: z.uuidv4() });
const callback = z.object({
  authority: z.tuple([z.string().regex(/^S[A-Za-z0-9]{35}$/)]),
  status: z.tuple([z.enum(["OK", "NOK"])]),
});

function paymentError(error: unknown) {
  const response = writeError(error);
  response.headers.set("Cache-Control", headers["Cache-Control"]);
  return response;
}

export async function startZarinpalCheckout(
  request: NextRequest,
  {
    start,
    redirectUrl,
  }: {
    start(orderId: string, access: OrderAccess): Promise<{ authority: string }>;
    redirectUrl(authority: string): string;
  },
  readCustomer: ReadPaymentCustomer,
) {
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

    const parsed = checkout.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("invalid_payment_request", "invalid payment request");

    const { authority } = await start(parsed.data.orderId, access);
    return Response.json({ redirectUrl: redirectUrl(authority) }, { headers });
  } catch (error) {
    return paymentError(error);
  }
}

export async function returnFromZarinpal(
  request: NextRequest,
  {
    findOrderId,
    confirm,
  }: {
    findOrderId(authority: string): Promise<string | null>;
    confirm(authority: string): Promise<PaymentReceiptOutcome | null>;
  },
) {
  try {
    const query = request.nextUrl.searchParams;
    const parsed = callback.safeParse({
      authority: query.getAll("Authority"),
      status: query.getAll("Status"),
    });
    if (!parsed.success)
      throw invalid("invalid_payment_return", "invalid payment return");

    const {
      authority: [authority],
      status: [status],
    } = parsed.data;
    const orderId = await findOrderId(authority);
    if (!orderId)
      throw notFound("payment_attempt_not_found", "payment attempt not found");

    const outcome = status === "OK" ? await confirm(authority) : null;
    const result =
      status === "NOK"
        ? "cancelled"
        : outcome === null
          ? "unconfirmed"
          : outcome === "applied"
            ? null
            : "review";
    const location = checkoutHref(
      orderId,
      result ? "failed" : "success",
      result,
    );

    return new Response(null, {
      status: 303,
      headers: {
        ...headers,
        Location: location,
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    return paymentError(error);
  }
}
