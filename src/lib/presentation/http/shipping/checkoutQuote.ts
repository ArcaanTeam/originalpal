import type { NextRequest } from "next/server";
import { z } from "zod";
import { validationError } from "@/lib/application/errors";
import type { quoteGuestDeliveryUseCase } from "@/lib/application/usecase/shipping/quoteGuestDelivery";
import type { ResolveCartRequest } from "@/lib/presentation/http/cart/resolveCartRequest";
import { writeError } from "@/lib/presentation/http/errors";

const destination = z.object({
  province: z.string().trim().min(1).max(80),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9_-]{0,79}$/)
    .optional(),
  city: z.string().trim().min(1).max(80),
});
const headers = { "Cache-Control": "private, no-store" };

export async function handleDeliveryQuote(
  request: NextRequest,
  quote: ReturnType<typeof quoteGuestDeliveryUseCase>,
  resolve: ResolveCartRequest,
) {
  try {
    const result = destination.safeParse(
      await request.json().catch(() => null),
    );
    if (!result.success)
      throw validationError(
        "invalid delivery destination",
        result.error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          code: issue.code,
          message: issue.message,
        })),
      );
    const { cartId, customerId } = await resolve(request);
    return Response.json(await quote(cartId, result.data, customerId), {
      headers,
    });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
