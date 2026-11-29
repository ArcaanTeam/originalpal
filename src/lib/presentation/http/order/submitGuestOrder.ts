import type { NextRequest } from "next/server";
import { z } from "zod";
import { conflict, invalid, validationError } from "@/lib/application/errors";
import type { OrderSummary } from "@/lib/application/port/order";
import type { PlacePendingOrderCommand } from "@/lib/application/usecase/order/placePendingOrder";
import type { ResolveCartRequest } from "@/lib/presentation/http/cart/resolveCartRequest";
import { writeError } from "@/lib/presentation/http/errors";
import { shippingAddressSchema } from "./shippingAddressSchema";

const amount = z.string().regex(/^(0|[1-9][0-9]{0,19})$/);
const submission = z.object({
  id: z.uuidv4(),
  expectedItemsTotalToman: amount,
  expectedPayableToman: amount.optional(),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9_-]{0,79}$/)
    .optional(),
  shippingSelection: z.object({
    method: z.string().regex(/^[a-z0-9-]{1,80}$/),
    expectedPriceToman: amount,
  }),
  address: shippingAddressSchema,
  acknowledged: z.literal(true),
});

const headers = { "Cache-Control": "private, no-store" };

export async function submitGuestOrderHandler(
  request: NextRequest,
  enabled: boolean,
  place: (command: PlacePendingOrderCommand) => Promise<OrderSummary>,
  resolve: ResolveCartRequest,
) {
  if (!enabled) return new Response(null, { status: 404, headers });
  try {
    if (
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site"
    ) {
      throw invalid(
        "invalid_checkout_request",
        "expected a same-site JSON checkout request",
      );
    }
    const parsed = submission.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw validationError(
        "invalid checkout details",
        parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          code: issue.code,
          message: issue.message,
        })),
      );

    const {
      id,
      address,
      expectedItemsTotalToman,
      expectedPayableToman,
      couponCode,
      shippingSelection,
    } = parsed.data;
    const { cartId, customerId } = await resolve(request);
    if (!cartId) throw conflict("checkout_cart_empty", "cart is empty");
    const order = await place({
      customerId,
      id,
      cartId,
      address,
      expectedItemsTotalToman,
      expectedPayableToman,
      couponCode,
      shippingSelection,
    });
    return Response.json(
      {
        id: order.id,
        number: order.number,
        status: order.status,
        payableToman: order.payableToman,
        reservationExpiresAt: order.reservationExpiresAt.toISOString(),
      },
      { headers },
    );
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
