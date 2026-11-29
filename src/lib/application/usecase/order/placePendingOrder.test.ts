import { expect, it, vi } from "vitest";
import { placePendingOrderUseCase } from "./placePendingOrder";

const now = new Date("2026-01-01");
const command = {
  id: "order-request",
  cartId: "cart-1",
  expectedItemsTotalToman: "250",
  address: {
    recipient: "Buyer",
    mobile: "09123456789",
    province: "Tehran",
    city: "Tehran",
    addressLine: "Address",
    postalCode: "1234567890",
  },
  shipping: { method: "standard", label: "Standard", priceToman: "50" },
};

function setup() {
  const repository = {
    lockActiveCart: vi.fn().mockResolvedValue(true),
    findOrder: vi.fn().mockResolvedValue(null),
    listLines: vi.fn().mockResolvedValue([
      {
        variantId: "b",
        quantity: 1,
        product: { name: "B", slug: "b", priceToman: 150 },
        available: 2,
      },
      {
        variantId: "a",
        quantity: 2,
        product: { name: "A", slug: "a", priceToman: 50 },
        available: 2,
      },
    ]),
    lockVariants: vi.fn().mockResolvedValue(true),
    reserve: vi.fn().mockResolvedValue(true),
    consumeAvailable: vi.fn().mockResolvedValue(true),
    quoteCheckoutCoupon: vi.fn().mockResolvedValue(null),
    saveCouponRedemption: vi.fn(),
    save: vi.fn().mockResolvedValue({
      id: command.id,
      number: 1,
      status: "pending_payment",
    }),
    clearCart: vi.fn(),
    listActiveRates: vi.fn().mockResolvedValue([]),
  };
  return {
    repository,
    place: placePendingOrderUseCase(
      (operation) => operation(repository),
      () => now,
    ),
  };
}

it("locks variants in a stable order and snapshots the latest prices before clearing the cart", async () => {
  const { repository, place } = setup();
  await place(command);
  expect(repository.lockVariants).toHaveBeenCalledWith(["a", "b"]);
  expect(repository.reserve).toHaveBeenNthCalledWith(1, "a", 2);
  expect(repository.save).toHaveBeenCalledWith(
    expect.objectContaining({
      cartId: "cart-1",
      itemsTotalToman: "250",
      payableToman: "300",
      lines: [
        expect.objectContaining({
          variantId: "a",
          priceToman: 50,
          quantity: 2,
        }),
        expect.objectContaining({ variantId: "b", priceToman: 150 }),
      ],
    }),
  );
  expect(repository.clearCart).toHaveBeenCalledWith("cart-1");
});

it("rejects a changed quote before any stock write", async () => {
  const { repository, place } = setup();
  await expect(
    place({ ...command, expectedItemsTotalToman: "249" }),
  ).rejects.toMatchObject({ reasonCode: "checkout_quote_changed" });
  expect(repository.reserve).not.toHaveBeenCalled();
});

it("replays the same order without touching stock", async () => {
  const { repository, place } = setup();
  const original = {
    id: command.id,
    number: 1,
    status: "pending_payment",
    cartId: command.cartId,
  };
  repository.findOrder.mockResolvedValue(original);
  expect(await place(command)).toEqual(original);
  expect(repository.reserve).not.toHaveBeenCalled();
});

it("rejects a stale shipping rate before reserving stock", async () => {
  const { repository, place } = setup();
  repository.listActiveRates.mockResolvedValue([
    {
      method: "standard",
      label: "Standard",
      province: null,
      city: null,
      priceToman: 70,
      freeAtToman: null,
      etaDays: 3,
    },
  ]);
  const { shipping, ...base } = command;
  await expect(
    place({
      ...base,
      shippingSelection: { method: shipping.method, expectedPriceToman: "50" },
    }),
  ).rejects.toMatchObject({ reasonCode: "checkout_shipping_changed" });
  expect(repository.reserve).not.toHaveBeenCalled();
});

it("retains the authenticated customer in the order snapshot", async () => {
  const { repository, place } = setup();
  await place({ ...command, customerId: "customer-1" });
  expect(repository.save).toHaveBeenCalledWith(
    expect.objectContaining({ customerId: "customer-1" }),
  );
});

it("snapshots the sale price and original unit price when the quote matches", async () => {
  const { repository, place } = setup();
  repository.listLines.mockResolvedValue([
    {
      variantId: "a",
      quantity: 2,
      product: { name: "A", slug: "a", priceToman: 40, listPriceToman: 50 },
      available: 2,
    },
  ]);
  await place({ ...command, expectedItemsTotalToman: "80" });
  expect(repository.save).toHaveBeenCalledWith(
    expect.objectContaining({
      itemsTotalToman: "80",
      lines: [expect.objectContaining({ priceToman: 40, listPriceToman: 50 })],
    }),
  );
});

it("consumes available stock and saves a paid order when the payable total is zero", async () => {
  const { repository, place } = setup();
  repository.listLines.mockResolvedValue([
    {
      variantId: "a",
      quantity: 2,
      available: 2,
      product: { name: "A", slug: "a", priceToman: 0 },
    },
  ]);
  repository.save.mockImplementation(async (order) => order);
  const order = await place({
    ...command,
    expectedItemsTotalToman: "0",
    shipping: { ...command.shipping, priceToman: "0" },
  });
  expect(order.status).toBe("paid");
  expect(repository.consumeAvailable).toHaveBeenCalledExactlyOnceWith("a", 2);
  expect(repository.reserve).not.toHaveBeenCalled();
  expect(repository.clearCart).toHaveBeenCalledWith(command.cartId);
});

it("records the verified coupon in the same transaction as the order", async () => {
  const { repository, place } = setup();
  repository.quoteCheckoutCoupon.mockResolvedValue({
    couponId: "coupon",
    itemsDiscountToman: "40",
    shippingDiscountToman: "0",
    payableToman: "260",
  });
  await place({
    ...command,
    couponCode: "SAVE40",
    expectedPayableToman: "260",
  });
  expect(repository.save).toHaveBeenCalledWith(
    expect.objectContaining({ payableToman: "260", discountToman: "40" }),
  );
  expect(repository.saveCouponRedemption).toHaveBeenCalledExactlyOnceWith(
    command.id,
    undefined,
    {
      couponId: "coupon",
      itemsDiscountToman: "40",
      shippingDiscountToman: "0",
      payableToman: "260",
    },
    now,
  );
});
