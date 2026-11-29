import "server-only";
import { conflict } from "@/lib/application/errors";
import type {
  AppliedCoupon,
  CheckoutCouponInput,
} from "@/lib/application/port/coupon";
import type { quoteCart } from "@/lib/domain/cart/quote";
import {
  quoteDeliveryRates,
  type DeliveryDestination,
  type DeliveryRate,
} from "@/lib/domain/shipping/rates";

export function quoteGuestDeliveryUseCase(deps: {
  readCart: (
    cartId: string | undefined,
  ) => Promise<ReturnType<typeof quoteCart>>;
  quoteCoupon?: (input: CheckoutCouponInput) => Promise<AppliedCoupon | null>;
  listActiveRates: () => Promise<DeliveryRate[]>;
}) {
  return async (
    cartId: string | undefined,
    destination: DeliveryDestination & { couponCode?: string },
    customerId?: string,
  ) => {
    const cart = await deps.readCart(cartId);
    if (!cart.lines.length)
      throw conflict("checkout_cart_empty", "cart is empty");
    if (cart.lines.some((line) => line.status !== "available")) {
      throw conflict(
        "checkout_unavailable",
        "cart items are no longer available",
      );
    }

    const methods = quoteDeliveryRates(
      await deps.listActiveRates(),
      destination,
      cart.subtotalToman,
    );
    const now = new Date();
    const lines = cart.lines.flatMap(({ product, variantId, quantity }) =>
      product ? [{ ...product, variantId, quantity }] : [],
    );
    const quotes = await Promise.all(
      methods.map(async (method) => {
        const coupon = await deps.quoteCoupon?.({
          code: destination.couponCode,
          customerId,
          lines,
          shippingToman: method.priceToman,
          now,
        });
        if (destination.couponCode && !coupon) return null;
        return {
          ...method,
          payableToman:
            coupon?.payableToman ??
            (BigInt(cart.subtotalToman) + BigInt(method.priceToman)).toString(),
          ...(coupon && {
            discountToman: (
              BigInt(coupon.itemsDiscountToman) +
              BigInt(coupon.shippingDiscountToman)
            ).toString(),
          }),
        };
      }),
    );
    const available = quotes.filter((quote) => quote !== null);
    if (methods.length && !available.length)
      throw conflict("checkout_coupon_unavailable", "coupon is unavailable");
    return { itemsTotalToman: cart.subtotalToman, methods: available };
  };
}
