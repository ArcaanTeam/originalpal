import { expect, it, vi } from "vitest";
import { sweepExpiredOrdersUseCase } from "./sweepExpiredOrders";

it("isolates failures and counts successful, skipped and failed releases", async () => {
  const now = new Date("2026-01-01");
  const error = new Error("fixture");
  const listDue = vi.fn().mockResolvedValue(["first", "second", "third"]);
  const expire = vi
    .fn()
    .mockResolvedValueOnce(true)
    .mockRejectedValueOnce(error)
    .mockResolvedValueOnce(false);
  const onFailure = vi.fn();

  const sweep = sweepExpiredOrdersUseCase({
    listDue,
    expire,
    onFailure,
    now: () => now,
  });
  expect(await sweep()).toEqual({
    scanned: 3,
    released: 1,
    skipped: 1,
    failed: 1,
  });
  expect(listDue).toHaveBeenCalledWith(now, 50);
  expect(onFailure).toHaveBeenCalledWith("second", error);
  expect(expire).toHaveBeenNthCalledWith(3, "third");
});
