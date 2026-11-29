import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { CartTransaction } from "@/lib/application/port/cart";
import {
  MAX_CART_LINES,
  MAX_CART_QUANTITY,
  quoteCart,
} from "@/lib/domain/cart/quote";
import { invalidInput } from "@/lib/domain/errors";

export const GUEST_CART_TTL_SECONDS = 30 * 24 * 60 * 60;

export type GuestCartChange =
  | { action: "add"; variantId: string }
  | { action: "set"; variantId: string; quantity: number };

export function changeGuestCartUseCase(
  transact: CartTransaction,
  newId: () => string,
  clock: () => Date,
) {
  return async (currentId: string | undefined, change: GuestCartChange) => {
    if (
      change.action === "set" &&
      (!Number.isInteger(change.quantity) ||
        change.quantity < 0 ||
        change.quantity > MAX_CART_QUANTITY)
    ) {
      throw invalidInput("invalid cart quantity");
    }
    const now = clock();
    return transact(async (repository) => {
      const active =
        currentId && (await repository.lockActiveCart(currentId, now));
      const lines = active ? await repository.listLines(currentId, now) : [];
      const line = lines.find(
        ({ variantId }) => variantId === change.variantId,
      );
      const quantity =
        change.action === "add" ? (line?.quantity ?? 1) : change.quantity;

      if (quantity > 0) {
        const variant = await repository.findVariant(change.variantId);
        if (!variant)
          throw notFound(
            "cart_product_unavailable",
            "product is no longer available",
          );
        if (quantity > variant.available)
          throw conflict(
            "cart_stock_unavailable",
            "requested quantity is unavailable",
          );
        if (!line && lines.length >= MAX_CART_LINES)
          throw conflict("cart_full", "cart is full");
      } else if (!line) {
        return { newCartId: undefined, quote: quoteCart(lines) };
      }

      const cartId = active ? currentId : newId();
      if (!active)
        await repository.create(
          cartId,
          new Date(now.getTime() + GUEST_CART_TTL_SECONDS * 1000),
        );
      await repository.setQuantity(cartId, change.variantId, quantity);
      return {
        newCartId: active ? undefined : cartId,
        quote: quoteCart(await repository.listLines(cartId, now)),
      };
    });
  };
}
