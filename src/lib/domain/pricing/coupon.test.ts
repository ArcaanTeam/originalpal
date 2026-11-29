import { expect, it } from "vitest";
import { quoteCoupon, selectCoupon, type CouponRule } from "./coupon";

const now = new Date("2026-01-02");
const lines = [
  { productId: "p1", categoryIds: ["c1"], priceToman: 101, quantity: 3 },
  { productId: "p2", categoryIds: ["c2"], priceToman: 1000, quantity: 1 },
];
const rule: CouponRule = {
  type: "percent",
  value: 15,
  active: true,
  productIds: [],
  categoryIds: ["c1"],
  minOrderToman: 1000,
  maxDiscountToman: 40,
};

it("checks the cart minimum and applies the cap only to post-promotion eligible items", () => {
  expect(quoteCoupon(rule, lines, "25", now)).toEqual({
    itemsDiscountToman: "40",
    shippingDiscountToman: "0",
    payableToman: "1288",
  });
  expect(
    quoteCoupon({ ...rule, maxDiscountToman: null }, lines, "25", now)
      ?.itemsDiscountToman,
  ).toBe("45");
  expect(
    quoteCoupon({ ...rule, minOrderToman: 1304 }, lines, "25", now),
  ).toBeNull();
});

it("treats product and category scopes as a union and clamps fixed discounts", () => {
  const quote = quoteCoupon(
    {
      ...rule,
      type: "fixed",
      value: 2000,
      maxDiscountToman: null,
      productIds: ["p1"],
      categoryIds: [],
    },
    lines,
    "0",
    now,
  );
  expect(quote).toEqual({
    itemsDiscountToman: "303",
    shippingDiscountToman: "0",
    payableToman: "1000",
  });
  expect(
    quoteCoupon(
      { ...rule, productIds: ["p2"], maxDiscountToman: null },
      lines,
      "0",
      now,
    )?.itemsDiscountToman,
  ).toBe("195");
});

it("checks schedule boundaries and waives shipping only for eligible carts", () => {
  const free = {
    ...rule,
    type: "free_shipping" as const,
    value: 0,
    maxDiscountToman: null,
    startsAt: now,
  };
  expect(quoteCoupon(free, lines, "25", now)).toEqual({
    itemsDiscountToman: "0",
    shippingDiscountToman: "25",
    payableToman: "1303",
  });
  expect(quoteCoupon({ ...free, endsAt: now }, lines, "25", now)).toBeNull();
  expect(
    quoteCoupon({ ...free, categoryIds: ["other"] }, lines, "25", now),
  ).toBeNull();
  expect(quoteCoupon({ ...free, active: false }, lines, "25", now)).toBeNull();
});

it("uses a supplied code or picks the best automatic coupon without stacking", () => {
  const automatic = {
    ...rule,
    id: "automatic",
    code: null,
    type: "fixed" as const,
    value: 100,
    maxDiscountToman: null,
  };
  const manual = { ...rule, id: "manual", code: "SAVE40" };
  const runnerUp = { ...automatic, id: "runner-up", value: 60 };

  expect(
    selectCoupon([manual, runnerUp, automatic], undefined, lines, "25", now)
      ?.couponId,
  ).toBe("automatic");
  expect(
    selectCoupon([automatic, manual], " save40 ", lines, "25", now),
  ).toMatchObject({
    couponId: "manual",
    itemsDiscountToman: "40",
  });
  expect(
    selectCoupon([automatic, manual], "missing", lines, "25", now),
  ).toBeNull();
});
