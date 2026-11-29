import "server-only";
import { conflict } from "@/lib/application/errors";
import type {
  CheckoutRepository,
  OrderTransaction,
} from "@/lib/application/port/order";
import { invalidInput } from "@/lib/domain/errors";
import { canAccessOrder } from "@/lib/domain/order/order";
import type {
  ShippingAddressSnapshot,
  ShippingQuoteSnapshot,
} from "@/lib/domain/order/order";
import { quoteDeliveryRates } from "@/lib/domain/shipping/rates";

const RESERVATION_MS = 15 * 60 * 1000;

export type PlacePendingOrderCommand = {
  id: string;
  cartId: string;
  customerId?: string;
  expectedItemsTotalToman: string;
  expectedPayableToman?: string;
  couponCode?: string;
  address: ShippingAddressSnapshot;
} & (
  | { shipping: ShippingQuoteSnapshot; shippingSelection?: never }
  | {
      shipping?: never;
      shippingSelection: { method: string; expectedPriceToman: string };
    }
);

export function placePendingOrderUseCase(
  transact: OrderTransaction<CheckoutRepository>,
  clock: () => Date,
) {
  return async (command: PlacePendingOrderCommand) => {
    if (command.shipping && !/^\d{1,20}$/.test(command.shipping.priceToman))
      throw invalidInput("invalid shipping total");
    return transact(async (repository) => {
      const started = clock();
      // The cart lock makes duplicate submission and concurrent cart changes serial.
      const active = await repository.lockActiveCart(command.cartId, started);
      const existing = await repository.findOrder(command.id);
      if (existing) {
        if (
          existing.cartId !== command.cartId ||
          !canAccessOrder(existing, command)
        )
          throw conflict(
            "checkout_reference_taken",
            "checkout reference already used",
          );
        return existing;
      }
      if (!active) throw conflict("checkout_cart_expired", "cart has expired");

      const originalLines = await repository.listLines(command.cartId, started);
      if (!originalLines.length)
        throw conflict("checkout_cart_empty", "cart has no items");
      const ids = originalLines.map(({ variantId }) => variantId).sort();
      if (!(await repository.lockVariants(ids)))
        throw conflict(
          "checkout_unavailable",
          "cart items are no longer available",
        );

      const now = clock();
      const currentLines = await repository.listLines(command.cartId, now);
      if (currentLines.length !== ids.length)
        throw conflict("checkout_cart_expired", "cart has expired");
      const byVariant = new Map(
        currentLines.map((line) => [line.variantId, line]),
      );
      const lines = ids.map((variantId) => {
        const line = byVariant.get(variantId);
        if (!line?.product || line.available < line.quantity) {
          throw conflict(
            "checkout_unavailable",
            "cart items are no longer available",
          );
        }
        return { variantId, quantity: line.quantity, ...line.product };
      });
      const total = lines.reduce(
        (sum, line) => sum + BigInt(line.priceToman) * BigInt(line.quantity),
        BigInt(0),
      );
      if (total.toString() !== command.expectedItemsTotalToman)
        throw conflict("checkout_quote_changed", "cart prices have changed");

      let shipping = command.shipping;
      const selection = command.shippingSelection;
      if (selection) {
        const rate = quoteDeliveryRates(
          await repository.listActiveRates(),
          command.address,
          total.toString(),
        ).find((method) => method.method === selection.method);
        if (!rate || rate.priceToman !== selection.expectedPriceToman) {
          throw conflict(
            "checkout_shipping_changed",
            "delivery rates have changed",
          );
        }
        shipping = rate;
      }

      if (!shipping) throw invalidInput("missing shipping selection");

      const coupon = await repository.quoteCheckoutCoupon({
        code: command.couponCode,
        customerId: command.customerId,
        lines,
        shippingToman: shipping.priceToman,
        now,
      });
      if (command.couponCode && !coupon)
        throw conflict("checkout_coupon_unavailable", "coupon is unavailable");
      const payable = coupon
        ? BigInt(coupon.payableToman)
        : total + BigInt(shipping.priceToman);
      if (
        (coupon || command.expectedPayableToman !== undefined) &&
        payable.toString() !== command.expectedPayableToman
      ) {
        throw conflict("checkout_quote_changed", "cart prices have changed");
      }
      const noPaymentDue = payable === BigInt(0);
      for (const line of lines) {
        const committed = noPaymentDue
          ? await repository.consumeAvailable(line.variantId, line.quantity)
          : await repository.reserve(line.variantId, line.quantity);
        if (!committed) {
          throw conflict(
            "checkout_unavailable",
            "cart items are no longer available",
          );
        }
      }
      const order = await repository.save({
        id: command.id,
        cartId: command.cartId,
        customerId: command.customerId,
        address: command.address,
        shipping,
        itemsTotalToman: total.toString(),
        payableToman: payable.toString(),
        ...(coupon && {
          discountToman: (
            BigInt(coupon.itemsDiscountToman) +
            BigInt(coupon.shippingDiscountToman)
          ).toString(),
        }),
        status: noPaymentDue ? "paid" : "pending_payment",
        lines,
        createdAt: now,
        reservationExpiresAt: noPaymentDue
          ? now
          : new Date(now.getTime() + RESERVATION_MS),
      });
      if (!order)
        throw conflict(
          "checkout_reference_taken",
          "checkout reference already used",
        );
      if (coupon)
        await repository.saveCouponRedemption(
          order.id,
          command.customerId,
          coupon,
          now,
        );
      await repository.clearCart(command.cartId);
      return order;
    });
  };
}
