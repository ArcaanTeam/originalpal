import { expect, it } from "vitest";
import { customerReturnTo, customerSignInHref } from "./customerSignInHref";

it("preserves product sections and account destinations after sign-in", () => {
  const target = "/store/product/soundcore-q20i#product-reviews";
  expect(customerReturnTo(target)).toBe(target);
  expect(
    new URL(customerSignInHref(target), "http://localhost").searchParams.get(
      "returnTo",
    ),
  ).toBe(target);
  expect(customerReturnTo("/store/account/orders")).toBe(
    "/store/account/orders",
  );
});

it.each([
  "//external.test",
  "https://external.test",
  "/store/../admin",
  "/store/product/../admin",
  "/store/product/foo%2f..",
  "/store/account/profile",
  "/store/product/item?next=evil",
  "/store/product/item#anything",
  "\\external.test",
  ["/store/account/orders"],
])("rejects unrecognized return destinations %j", (target) => {
  expect(customerReturnTo(target)).toBeUndefined();
});

it("returns to the shipping step and rejects other checkout destinations", () => {
  expect(customerReturnTo("/store/checkout/shipping")).toBe(
    "/store/checkout/shipping",
  );
  expect(customerReturnTo("/store/checkout/payment")).toBeUndefined();
  expect(
    customerReturnTo("/store/checkout/shipping?next=//outside.test"),
  ).toBeUndefined();
});

it("returns to the product-specific review form after sign-in", () => {
  const target = "/store/product/soundcore-q20i/review";
  expect(customerReturnTo(target)).toBe(target);
  expect(customerReturnTo(target + "?returnTo=//outside.test")).toBeUndefined();
});

it("returns to the cart after sign-in", () => {
  expect(customerReturnTo("/store/cart")).toBe("/store/cart");
  expect(customerReturnTo("/store/cart?next=//outside.test")).toBeUndefined();
});
