import { expect, it, vi } from "vitest";
import { deliverReceiptsUseCase } from "./deliverReceipts";

it("acknowledges only accepted deliveries and leaves failures leased for retry", async () => {
  const jobs = [
    { orderId: "order-1", number: 123, mobile: "09123456789" },
    { orderId: "order-2", number: 124, mobile: "09123456789" },
  ];
  const claim = vi.fn().mockResolvedValue(jobs);
  const send = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error());
  const delivered = vi.fn();
  const now = () => new Date("2026-01-01");
  const run = deliverReceiptsUseCase({ claim, send, delivered, now });

  expect(await run()).toEqual({ scanned: 2, delivered: 1, failed: 1 });
  expect(send).toHaveBeenNthCalledWith(1, jobs[0], "payment_receipt:order-1");
  expect(delivered).toHaveBeenCalledExactlyOnceWith("order-1", now());
});
