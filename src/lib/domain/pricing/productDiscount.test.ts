import { expect, it } from "vitest";
import { discountedUnitPrice } from "./productDiscount";

const start = new Date("2026-01-01");
const end = new Date("2026-01-02");

it("uses an inclusive start and exclusive end, rounding percent down in whole tomans", () => {
  const discount = {
    mode: "percent" as const,
    value: 15,
    startsAt: start,
    endsAt: end,
  };
  expect(
    discountedUnitPrice(101, discount, new Date(start.getTime() - 1)),
  ).toBe(101);
  expect(discountedUnitPrice(101, discount, start)).toBe(86);
  expect(discountedUnitPrice(101, discount, end)).toBe(101);
});

it("clamps fixed discounts to the unit price and applies a discount cap", () => {
  expect(discountedUnitPrice(100, { mode: "fixed", value: 200 }, start)).toBe(
    0,
  );
  expect(
    discountedUnitPrice(
      100,
      { mode: "percent", value: 50, maxDiscountToman: 20 },
      start,
    ),
  ).toBe(80);
});

it("keeps integer precision at the upper supported price", () => {
  expect(
    discountedUnitPrice(
      Number.MAX_SAFE_INTEGER,
      { mode: "percent", value: 99 },
      start,
    ),
  ).toBe(90071992547410);
});
