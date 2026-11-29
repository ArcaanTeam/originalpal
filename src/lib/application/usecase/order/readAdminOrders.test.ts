import { expect, it, vi } from "vitest";
import { readAdminOrdersUseCase } from "./readAdminOrders";

it("returns a bounded page and derives its continuation from the final visible order", async () => {
  const list = vi
    .fn()
    .mockResolvedValue(
      Array.from({ length: 26 }, (_, i) => ({ number: 100 - i })),
    );
  const result = await readAdminOrdersUseCase(list)(101);
  expect(list).toHaveBeenCalledWith(101, 26);
  expect(result.orders).toHaveLength(25);
  expect(result.nextBefore).toBe(76);
});
