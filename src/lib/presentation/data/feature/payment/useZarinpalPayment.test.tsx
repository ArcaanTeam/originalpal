// @vitest-environment jsdom
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import useZarinpalPayment from "./useZarinpalPayment";

afterEach(() => vi.unstubAllGlobals());

it("navigates only to an HTTPS ZarinPal sandbox session and supports retry", async () => {
  const navigate = vi.fn();
  const redirectUrl =
    "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000000001";
  const fetchPayment = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ redirectUrl: "https://example.com" }),
    )
    .mockResolvedValueOnce(Response.json({ redirectUrl }));
  vi.stubGlobal("fetch", fetchPayment);
  const client = new QueryClient();
  const { result } = renderHook(() => useZarinpalPayment("order-1", navigate), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });

  act(() => result.current.pay());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(navigate).not.toHaveBeenCalled();

  act(() => result.current.pay());
  await waitFor(() =>
    expect(navigate).toHaveBeenCalledExactlyOnceWith(redirectUrl),
  );
  expect(fetchPayment).toHaveBeenLastCalledWith(
    "/api/store/checkout/payment/zarinpal/start",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: "order-1" }),
    },
  );
});
