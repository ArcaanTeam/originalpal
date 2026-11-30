import { expect, it, vi } from "vitest";
import { cancelPendingOrderUseCase } from "./cancelPendingOrder";

it("releases stock once and treats a repeated cancellation as successful", async () => {
  const repo = {
    lockOwnedOrder: vi
      .fn()
      .mockResolvedValueOnce("pending_payment")
      .mockResolvedValueOnce("cancelled"),
    listReservedLines: vi.fn().mockResolvedValue([
      { variantId: "b", quantity: 2 },
      { variantId: "a", quantity: 1 },
    ]),
    lockVariants: vi.fn().mockResolvedValue(true),
    release: vi.fn().mockResolvedValue(true),
    cancel: vi.fn(),
  };
  const clock = new Date("2026-11-30T00:00:00Z");
  const cancel = cancelPendingOrderUseCase(
    async (run) => run(repo),
    () => clock,
  );
  await cancel("order", { customerId: "owner" });
  await cancel("order", { customerId: "owner" });
  expect(repo.lockOwnedOrder).toHaveBeenCalledWith(
    "order",
    { customerId: "owner" },
    clock,
  );
  expect(repo.lockVariants).toHaveBeenCalledExactlyOnceWith(["a", "b"]);
  expect(repo.release.mock.calls).toEqual([
    ["a", 1],
    ["b", 2],
  ]);
  expect(repo.cancel).toHaveBeenCalledExactlyOnceWith("order", clock);
});

it.each([
  [null, "order_not_found"],
  ["paid", "order_cancellation_unavailable"],
])(
  "does not release reservations for an inaccessible or nonpending order",
  async (status, reasonCode) => {
    const repo = {
      lockOwnedOrder: vi.fn().mockResolvedValue(status),
      listReservedLines: vi.fn(),
      lockVariants: vi.fn(),
      release: vi.fn(),
      cancel: vi.fn(),
    };
    await expect(
      cancelPendingOrderUseCase(
        async (run) => run(repo),
        () => new Date(),
      )("order", { cartId: "guest" }),
    ).rejects.toMatchObject({ reasonCode });
    expect(repo.release).not.toHaveBeenCalled();
    expect(repo.cancel).not.toHaveBeenCalled();
  },
);
