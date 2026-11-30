import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { returnFromZarinpal, startZarinpalCheckout } from "./zarinpalCheckout";

const cartId = "00000000-0000-4000-8000-000000000001";
const orderId = "00000000-0000-4000-8000-000000000002";
const authority = "S00000000000000000000000000000000001";

it("starts with the guest identity and returns the sandbox redirect", async () => {
  const start = vi.fn().mockResolvedValue({ authority });
  const redirectUrl = vi
    .fn()
    .mockReturnValue("https://sandbox.zarinpal.com/pg/StartPay/example");
  const request = new NextRequest("https://shop.example", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: `originalpal_guest_cart=${cartId}`,
    },
    body: JSON.stringify({ orderId, amountToman: "1" }),
  });

  const response = await startZarinpalCheckout(
    request,
    { start, redirectUrl },
    async () => null,
  );
  expect(start).toHaveBeenCalledExactlyOnceWith(orderId, {
    cartId,
    customerId: undefined,
  });
  expect(redirectUrl).toHaveBeenCalledExactlyOnceWith(authority);
  expect(await response.json()).toEqual({
    redirectUrl: redirectUrl(authority),
  });
});

it("verifies a successful return and ignores browser-provided order and amount", async () => {
  const findOrderId = vi.fn().mockResolvedValue(orderId);
  const confirm = vi.fn().mockResolvedValue("applied");
  const request = new NextRequest(
    `https://shop.example/?Authority=${authority}&Status=OK&orderId=wrong&amount=1`,
  );

  const response = await returnFromZarinpal(request, { findOrderId, confirm });
  expect(findOrderId).toHaveBeenCalledExactlyOnceWith(authority);
  expect(confirm).toHaveBeenCalledExactlyOnceWith(authority);
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(
    `/store/checkout/success?order=${orderId}`,
  );
  expect(response.headers.get("cache-control")).toBe("private, no-store");
});

it("only verifies a known authority with an unambiguous successful status", async () => {
  const findOrderId = vi
    .fn()
    .mockResolvedValueOnce(orderId)
    .mockResolvedValueOnce(null);
  const confirm = vi.fn();
  const dependencies = { findOrderId, confirm };
  const url = `https://shop.example/?Authority=${authority}`;
  expect(
    (
      await returnFromZarinpal(
        new NextRequest(`${url}&Status=NOK`),
        dependencies,
      )
    ).status,
  ).toBe(303);
  expect(
    (
      await returnFromZarinpal(
        new NextRequest(`${url}&Status=OK`),
        dependencies,
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await returnFromZarinpal(
        new NextRequest(`${url}&Status=OK&Status=NOK`),
        dependencies,
      )
    ).status,
  ).toBe(400);
  expect(confirm).not.toHaveBeenCalled();
});

it.each([
  ["NOK", null, "cancelled"],
  ["OK", null, "unconfirmed"],
  ["OK", "reservation_expired", "review"],
] as const)(
  "returns a status notice for %s with outcome %s",
  async (status, outcome, notice) => {
    const request = new NextRequest(
      `https://shop.example/?Authority=${authority}&Status=${status}`,
    );
    const response = await returnFromZarinpal(request, {
      findOrderId: async () => orderId,
      confirm: async () => outcome,
    });
    expect(response.headers.get("location")).toBe(
      `/store/checkout/failed?order=${orderId}&payment=${notice}`,
    );
  },
);
