import { expect, it } from "vitest";
import { checkoutStage, checkoutHref } from "./checkoutDestination";

it("classifies payment from persisted order status before callback hints", () => {
  expect(checkoutStage("paid", "cancelled")).toBe("success");
  expect(checkoutStage("delivered")).toBe("success");
  expect(checkoutStage("cancelled")).toBe("failed");
  expect(checkoutStage("pending_payment", "review")).toBe("failed");
  expect(checkoutStage("pending_payment", "unknown")).toBe("payment");
});

it("preserves only known provider notices in checkout URLs", () => {
  expect(checkoutHref("order", "failed", "unconfirmed")).toBe(
    "/store/checkout/failed?order=order&payment=unconfirmed",
  );
  expect(checkoutHref("order", "success", "review")).toBe(
    "/store/checkout/success?order=order",
  );
});
