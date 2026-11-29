import { expect, it, vi } from "vitest";
import { startPaymentUseCase } from "./startPayment";

const now = new Date("2026-01-01T00:00:00Z");
const order = {
  id: "order-1",
  cartId: "cart-1",
  number: 1,
  payableToman: "42000",
  reservationExpiresAt: new Date("2026-01-01T00:10:00Z"),
  status: "pending_payment" as const,
};

it("uses the stored order total and saves the provider authority", async () => {
  const start = vi.fn().mockResolvedValue({ authority: "authority-1" });
  const save = vi.fn().mockResolvedValue(true);
  const initiate = startPaymentUseCase(
    { findOrder: async () => order },
    { save },
    { provider: "fake", start },
    () => now,
  );

  await expect(initiate(order.id, { cartId: order.cartId })).resolves.toEqual({
    provider: "fake",
    authority: "authority-1",
  });
  expect(start).toHaveBeenCalledExactlyOnceWith({
    orderId: order.id,
    amountToman: "42000",
  });
  expect(save).toHaveBeenCalledExactlyOnceWith({
    orderId: order.id,
    amountToman: "42000",
    provider: "fake",
    authority: "authority-1",
  });
});

it("denies another guest and prevents initiating at the reservation deadline", async () => {
  const start = vi.fn();
  const initiate = startPaymentUseCase(
    { findOrder: async () => order },
    { save: vi.fn() },
    { provider: "fake", start },
    () => order.reservationExpiresAt,
  );

  await expect(
    initiate(order.id, { cartId: "different-cart" }),
  ).rejects.toMatchObject({
    reasonCode: "order_not_found",
  });
  await expect(
    initiate(order.id, { cartId: order.cartId }),
  ).rejects.toMatchObject({
    reasonCode: "payment_order_unavailable",
  });
  expect(start).not.toHaveBeenCalled();
});

it("withholds the authority when the attempt cannot be persisted", async () => {
  const initiate = startPaymentUseCase(
    { findOrder: async () => order },
    { save: async () => false },
    { provider: "fake", start: async () => ({ authority: "collision" }) },
    () => now,
  );

  await expect(
    initiate(order.id, { cartId: order.cartId }),
  ).rejects.toMatchObject({
    reasonCode: "payment_attempt_conflict",
  });
});

it("returns the persisted authority when another request wins the insert race", async () => {
  const start = vi.fn().mockResolvedValue({ authority: "unused-authority" });
  const save = vi.fn().mockResolvedValue(false);
  const findReusable = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ authority: "winning-authority" });
  const initiate = startPaymentUseCase(
    { findOrder: async () => order },
    { save, findReusable },
    { provider: "zarinpal-sandbox", start },
    () => now,
  );

  await expect(initiate(order.id, { cartId: order.cartId })).resolves.toEqual({
    provider: "zarinpal-sandbox",
    authority: "winning-authority",
  });
  expect(findReusable).toHaveBeenCalledTimes(2);
  expect(findReusable).toHaveBeenLastCalledWith("zarinpal-sandbox", order.id);
});

it("uses account ownership for signed-in orders and guest ownership for guest orders", async () => {
  const start = vi.fn().mockResolvedValue({ authority: "account-authority" });
  const initiate = startPaymentUseCase(
    { findOrder: async () => ({ ...order, customerId: "owner" }) },
    { save: async () => true },
    { provider: "fake", start },
    () => now,
  );
  await expect(
    initiate(order.id, { cartId: order.cartId, customerId: "other" }),
  ).rejects.toMatchObject({ reasonCode: "order_not_found" });
  await expect(
    initiate(order.id, { customerId: "owner" }),
  ).resolves.toMatchObject({ authority: "account-authority" });
  expect(start).toHaveBeenCalledTimes(1);
});
