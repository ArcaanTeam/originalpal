import { expect, it, vi } from "vitest";
import { applyVerifiedPaymentUseCase } from "./applyVerifiedPayment";

const now = new Date(100);
const command = {
  orderId: "order",
  provider: "gateway",
  reference: "receipt",
  amountToman: "100",
};

function setup() {
  const repo = {
    lockPaymentOrder: vi.fn().mockResolvedValue({
      status: "pending_payment",
      payableToman: "100",
      reservationExpiresAt: new Date(101),
    }),
    findReceipt: vi.fn().mockResolvedValue(null),
    saveReceipt: vi.fn().mockResolvedValue(true),
    listReservedLines: vi
      .fn()
      .mockResolvedValue([{ variantId: "variant", quantity: 1 }]),
    lockVariants: vi.fn().mockResolvedValue(true),
    consumeReserved: vi.fn().mockResolvedValue(true),
    markPaid: vi.fn(),
    enqueuePaymentReceipt: vi.fn(),
  };
  return {
    repo,
    apply: applyVerifiedPaymentUseCase(
      (op) => op(repo),
      () => now,
    ),
  };
}

it("consumes the reservation and marks the verified order paid", async () => {
  const { repo, apply } = setup();
  expect(await apply(command)).toBe("applied");
  expect(repo.consumeReserved).toHaveBeenCalledWith("variant", 1);
  expect(repo.markPaid).toHaveBeenCalledWith("order", now);
  expect(repo.enqueuePaymentReceipt).toHaveBeenCalledExactlyOnceWith(
    "order",
    now,
  );
});

it("records late payments for review without touching stock", async () => {
  const { repo, apply } = setup();
  repo.lockPaymentOrder.mockResolvedValue({
    status: "pending_payment",
    payableToman: "100",
    reservationExpiresAt: now,
  });
  expect(await apply(command)).toBe("reservation_expired");
  expect(repo.saveReceipt).toHaveBeenCalledWith(
    expect.objectContaining({ outcome: "reservation_expired" }),
  );
  expect(repo.consumeReserved).not.toHaveBeenCalled();
  expect(repo.enqueuePaymentReceipt).not.toHaveBeenCalled();
});

it("records a verified amount mismatch for review without touching stock", async () => {
  const { repo, apply } = setup();
  expect(await apply({ ...command, amountToman: "99" })).toBe(
    "amount_mismatch",
  );
  expect(repo.consumeReserved).not.toHaveBeenCalled();
  expect(repo.enqueuePaymentReceipt).not.toHaveBeenCalled();
});

it("replays a recorded receipt without consuming stock again", async () => {
  const { repo, apply } = setup();
  repo.findReceipt.mockResolvedValue({ ...command, outcome: "applied" });
  expect(await apply(command)).toBe("applied");
  expect(repo.saveReceipt).not.toHaveBeenCalled();
  expect(repo.consumeReserved).not.toHaveBeenCalled();
  expect(repo.enqueuePaymentReceipt).not.toHaveBeenCalled();
});
