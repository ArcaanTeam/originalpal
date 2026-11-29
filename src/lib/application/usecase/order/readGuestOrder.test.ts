import { expect, it, vi } from "vitest";
import { readGuestOrderUseCase } from "./readGuestOrder";

it("only looks up an order scoped to its guest cart", async () => {
  const find = vi.fn().mockResolvedValue(null);
  const read = readGuestOrderUseCase(find);
  await expect(read(undefined, "order")).rejects.toMatchObject({
    reasonCode: "order_not_found",
  });
  expect(find).not.toHaveBeenCalled();
  await expect(read("guest-2", "order")).rejects.toMatchObject({
    reasonCode: "order_not_found",
  });
  expect(find).toHaveBeenCalledWith("guest-2", "order");
});
