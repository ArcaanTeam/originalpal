import { expect, it } from "vitest";
import { discountInput } from "./discountInput";

const base = {
  mode: "percent",
  value: "۱۵",
  maxDiscountToman: "",
  startsAt: "",
  endsAt: "",
};

it("validates limits and explicitly interprets dates as UTC", () => {
  expect(
    discountInput.parse({ ...base, startsAt: "2027-01-01T10:30" }),
  ).toMatchObject({
    value: 15,
    startsAt: new Date("2027-01-01T10:30Z"),
    maxDiscountToman: null,
  });
  expect(discountInput.safeParse({ ...base, value: "101" }).success).toBe(
    false,
  );
  expect(
    discountInput.safeParse({
      ...base,
      startsAt: "2027-01-02T10:30",
      endsAt: "2027-01-01T10:30",
    }).success,
  ).toBe(false);
});
