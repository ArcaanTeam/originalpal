import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { invalid, validationError } from "@/lib/application/errors";
import {
  GUEST_CART_TTL_SECONDS,
  type GuestCartChange,
} from "@/lib/application/usecase/cart/guestCart";
import { MAX_CART_QUANTITY, type quoteCart } from "@/lib/domain/cart/quote";
import { writeError } from "@/lib/presentation/http/errors";
import { guestCartCookie } from "./guestCartCookie";
import type { ResolveCartRequest } from "./resolveCartRequest";

const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("add"), variantId: z.uuid() }),
  z.object({
    action: z.literal("set"),
    variantId: z.uuid(),
    quantity: z.number().int().min(0).max(MAX_CART_QUANTITY),
  }),
]);

type Quote = ReturnType<typeof quoteCart>;
interface Dependencies {
  read(cartId: string | undefined): Promise<Quote>;
  change(
    cartId: string | undefined,
    input: GuestCartChange,
  ): Promise<{ newCartId?: string; quote: Quote }>;
}

export async function guestCartHandler(
  deps: Dependencies,
  request: NextRequest,
  resolve: ResolveCartRequest,
) {
  try {
    const headers = { "Cache-Control": "private, no-store" };

    if (request.method === "GET") {
      const { cartId } = await resolve(request);
      return NextResponse.json(await deps.read(cartId), { headers });
    }
    const contentType = request.headers
      .get("content-type")
      ?.split(";", 1)[0]
      .trim()
      .toLowerCase();
    if (
      contentType !== "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site"
    ) {
      throw invalid(
        "invalid_cart_request",
        "expected a same-site JSON cart request",
      );
    }
    const parsed = command.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw validationError(
        "invalid cart change",
        parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          code: issue.code,
          message: issue.message,
        })),
      );

    const { cartId, customerId } = await resolve(request);
    const { newCartId, quote } = await deps.change(cartId, parsed.data);
    const response = NextResponse.json(quote, { headers });
    if (newCartId && !customerId) {
      response.cookies.set(guestCartCookie, newCartId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: GUEST_CART_TTL_SECONDS,
      });
    }
    return response;
  } catch (error) {
    return writeError(error);
  }
}
