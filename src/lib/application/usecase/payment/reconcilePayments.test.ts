import { expect, it, vi } from "vitest";
import { reconcilePaymentsUseCase } from "./reconcilePayments";

it("checks a bounded batch, closes verified attempts and leaves other attempts retryable", async () => {
  const claim = vi
    .fn()
    .mockResolvedValue(["applied", "late", "unpaid", "outage"]);
  const confirm = vi
    .fn()
    .mockResolvedValueOnce("applied")
    .mockResolvedValueOnce("reservation_expired")
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("outage"));
  const markResolved = vi.fn();
  const onFailure = vi.fn();
  const now = new Date("2026-01-01T12:00:00Z");
  const run = reconcilePaymentsUseCase({
    claim,
    confirm,
    markResolved,
    onFailure,
    now: () => now,
  });

  expect(await run()).toEqual({
    scanned: 4,
    resolved: 2,
    pending: 1,
    failed: 1,
  });
  expect(claim).toHaveBeenCalledExactlyOnceWith(now, 5);
  expect(markResolved.mock.calls).toEqual([["applied"], ["late"]]);
  expect(onFailure).toHaveBeenCalledExactlyOnceWith(
    "outage",
    expect.any(Error),
  );
});
