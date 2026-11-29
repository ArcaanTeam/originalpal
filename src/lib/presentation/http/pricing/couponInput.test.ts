import { expect, it } from "vitest";
import { couponInput } from "./couponInput";

const base = {
  label: "ارسال رایگان",
  code: "",
  applyMode: "automatic",
  type: "free_shipping",
  value: "",
  minOrderToman: "۵۰۰۰۰۰",
  maxDiscountToman: "",
  totalLimit: "۲۰",
  customerLimit: "",
  startsAt: "",
  endsAt: "",
  productIds: [],
  categoryIds: [],
};

it("validates automatic free-shipping terms and normalizes manual codes", () => {
  expect(couponInput.parse(base)).toMatchObject({
    code: null,
    value: 0,
    minOrderToman: 500000,
    totalLimit: 20,
    customerLimit: null,
  });
  expect(
    couponInput.parse({
      ...base,
      applyMode: "code",
      code: " save20 ",
      type: "percent",
      value: "۲۰",
    }),
  ).toMatchObject({ code: "SAVE20", value: 20 });
  expect(couponInput.safeParse({ ...base, code: "SAVE20" }).success).toBe(
    false,
  );
  expect(
    couponInput.safeParse({ ...base, type: "percent", value: "101" }).success,
  ).toBe(false);
});
