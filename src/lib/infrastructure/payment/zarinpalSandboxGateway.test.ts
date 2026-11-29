import { expect, it, vi } from "vitest";
import { ZarinpalSandboxGateway } from "./zarinpalSandboxGateway";

const merchantId = "00000000-0000-4000-8000-000000000001";
const callbackUrl =
  "https://shop.example/api/store/checkout/payment/zarinpal/return";
const authority = "S00000000000000000000000000000000001";
const request = { orderId: "order-1", amountToman: "42000" };
const attempt = { ...request, authority, provider: "zarinpal-sandbox" };

it("starts payment in the sandbox with the order amount converted exactly to rials", async () => {
  const fetchPayment = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ data: { code: 100, authority } }));
  const gateway = new ZarinpalSandboxGateway(
    merchantId,
    callbackUrl,
    fetchPayment,
  );
  await expect(gateway.start(request)).resolves.toEqual({ authority });
  const [url, options] = fetchPayment.mock.calls[0];
  expect(url).toBe("https://sandbox.zarinpal.com/pg/v4/payment/request.json");
  expect(JSON.parse(String(options?.body))).toEqual({
    merchant_id: merchantId,
    amount: 420000,
    callback_url: callbackUrl,
    description: "Original Pal order order-1",
  });
  expect(gateway.redirectUrl(authority)).toBe(
    `https://sandbox.zarinpal.com/pg/StartPay/${authority}`,
  );
});

it.each([100, 101])(
  "verifies code %s against the stored authority and amount",
  async (code) => {
    const fetchPayment = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ data: { code, ref_id: 201 } }));
    const gateway = new ZarinpalSandboxGateway(
      merchantId,
      callbackUrl,
      fetchPayment,
    );
    await expect(gateway.verify(authority, attempt)).resolves.toEqual({
      ...request,
      provider: attempt.provider,
      reference: "201",
    });
    const [url, options] = fetchPayment.mock.calls[0];
    expect(url).toBe("https://sandbox.zarinpal.com/pg/v4/payment/verify.json");
    expect(JSON.parse(String(options?.body))).toEqual({
      merchant_id: merchantId,
      amount: 420000,
      authority,
    });
  },
);

it("distinguishes payment rejection from an unusable provider response", async () => {
  const fetchPayment = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({ data: {}, errors: { code: -51 } }, { status: 401 }),
    )
    .mockResolvedValueOnce(Response.json({ data: { code: 101 } }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  const gateway = new ZarinpalSandboxGateway(
    merchantId,
    callbackUrl,
    fetchPayment,
  );
  await expect(gateway.verify("other", attempt)).resolves.toBeNull();
  expect(fetchPayment).not.toHaveBeenCalled();
  await expect(gateway.verify(authority, attempt)).resolves.toBeNull();
  await expect(gateway.verify(authority, attempt)).rejects.toThrow(/reference/);
  await expect(gateway.verify(authority, attempt)).rejects.toThrow(
    /unavailable/,
  );
});
