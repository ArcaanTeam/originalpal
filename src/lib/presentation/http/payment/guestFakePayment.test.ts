import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { guestFakePaymentHandler } from "./guestFakePayment";

const cartId = "00000000-0000-4000-8000-000000000001";
const orderId = "00000000-0000-4000-8000-000000000002";
const authority = "00000000-0000-4000-8000-000000000003";

function request(body: object, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost/api/store/checkout/payment/fake", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `originalpal_guest_cart=${cartId}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

it("starts and confirms a demo payment using the guest cookie", async () => {
  const start = vi.fn().mockResolvedValue({ provider: "fake", authority });
  const confirm = vi.fn().mockResolvedValue("applied");
  const dependencies = { start, confirm };

  const started = await guestFakePaymentHandler(
    request({ action: "start", orderId }),
    true,
    dependencies,
    async () => null,
  );
  expect(await started.json()).toEqual({ provider: "fake", authority });
  expect(start).toHaveBeenCalledExactlyOnceWith(orderId, {
    cartId,
    customerId: undefined,
  });

  const confirmed = await guestFakePaymentHandler(
    request({ action: "confirm", authority }),
    true,
    dependencies,
    async () => null,
  );
  expect(await confirmed.json()).toEqual({ outcome: "applied" });
  expect(confirmed.headers.get("cache-control")).toBe("private, no-store");
  expect(confirm).toHaveBeenCalledExactlyOnceWith(authority, {
    cartId,
    customerId: undefined,
  });
});

it("rejects disabled, cross-site, anonymous and malformed submissions", async () => {
  const dependencies = { start: vi.fn(), confirm: vi.fn() };
  const body = { action: "start", orderId };
  expect(
    (
      await guestFakePaymentHandler(
        request(body),
        false,
        dependencies,
        async () => null,
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await guestFakePaymentHandler(
        request(body, { "sec-fetch-site": "cross-site" }),
        true,
        dependencies,
        async () => null,
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await guestFakePaymentHandler(
        request(body, { cookie: "" }),
        true,
        dependencies,
        async () => null,
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await guestFakePaymentHandler(
        request({ action: "confirm" }),
        true,
        dependencies,
        async () => null,
      )
    ).status,
  ).toBe(400);
  expect(dependencies.start).not.toHaveBeenCalled();
  expect(dependencies.confirm).not.toHaveBeenCalled();
});

it("uses a validated account session without requiring a guest cart", async () => {
  const token = "a".repeat(43);
  const start = vi.fn().mockResolvedValue({ provider: "fake", authority });
  const confirm = vi.fn().mockResolvedValue("applied");
  const readCustomer = vi.fn().mockResolvedValue({ id: "account-owner" });
  const cookie = `originalpal_customer_session=${token}`;
  const access = { cartId: undefined, customerId: "account-owner" };
  for (const body of [
    { action: "start", orderId },
    { action: "confirm", authority },
  ]) {
    const response = await guestFakePaymentHandler(
      request(body, { cookie }),
      true,
      { start, confirm },
      readCustomer,
    );
    expect(response.status).toBe(200);
  }
  expect(readCustomer).toHaveBeenCalledWith(token);
  expect(start).toHaveBeenCalledExactlyOnceWith(orderId, access);
  expect(confirm).toHaveBeenCalledExactlyOnceWith(authority, access);
});
