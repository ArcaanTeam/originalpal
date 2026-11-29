import { expect, it, vi } from "vitest";
import { reviewReturn } from "./reviewReturn";

it.each([
  ["approved", "requested"],
  ["rejected", "requested"],
  ["received", "approved"],
] as const)("permits %s only from %s", async (next, previous) => {
  const compareAndSet = vi.fn().mockResolvedValue(true);
  await reviewReturn({ compareAndSet, exists: vi.fn() })("return-id", next);
  expect(compareAndSet).toHaveBeenCalledExactlyOnceWith(
    "return-id",
    previous,
    next,
  );
});

it.each([true, false])(
  "rejects an unavailable transition (exists=%s)",
  async (exists) => {
    const apply = reviewReturn({
      compareAndSet: vi.fn().mockResolvedValue(false),
      exists: vi.fn().mockResolvedValue(exists),
    });
    await expect(apply("return-id", "received")).rejects.toMatchObject({
      reasonCode: exists ? "return_state_conflict" : "return_not_found",
    });
  },
);
