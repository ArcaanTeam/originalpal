import { expect, it, vi } from "vitest";
import { confirmPaymentUseCase } from "./confirmPayment";

it("settles only a provider response matching the stored payment attempt", async () => {
  const attempt = {
    orderId: "order-1",
    provider: "fake",
    authority: "auth-1",
    amountToman: "1000",
  };
  const receipt = {
    orderId: attempt.orderId,
    provider: attempt.provider,
    amountToman: attempt.amountToman,
    reference: "receipt-1",
  };
  const find = vi.fn().mockResolvedValueOnce(null).mockResolvedValue(attempt);
  const verify = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ ...receipt, orderId: "order-2" })
    .mockResolvedValueOnce({ ...receipt, provider: "other" })
    .mockResolvedValueOnce({ ...receipt, amountToman: "999" })
    .mockResolvedValue(receipt);
  const settle = vi.fn().mockResolvedValue("applied");
  const confirm = confirmPaymentUseCase({ find }, { verify }, settle);

  for (let index = 0; index < 5; index++) {
    expect(await confirm("fake", "auth-1")).toBeNull();
  }
  expect(settle).not.toHaveBeenCalled();
  expect(await confirm("fake", "auth-1")).toBe("applied");
  expect(find).toHaveBeenCalledWith("fake", "auth-1");
  expect(verify).toHaveBeenCalledTimes(5);
  expect(verify).toHaveBeenCalledWith("auth-1", attempt);
  expect(settle).toHaveBeenCalledExactlyOnceWith(receipt);
});
