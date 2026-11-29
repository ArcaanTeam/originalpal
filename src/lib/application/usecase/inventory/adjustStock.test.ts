import { expect, it, vi } from "vitest";
import type { InventoryWriteRepository } from "@/lib/application/port/inventory";
import { adjustStockUseCase } from "./adjustStock";

const command = {
  id: "request-id",
  variantId: "variant-id",
  actorId: "staff-id",
  delta: 5,
  reason: " Delivery ",
};
const createdAt = new Date("2026-01-01");
const adjustment = {
  ...command,
  reason: "Delivery",
  balanceAfter: 9,
  createdAt,
};

function setup() {
  const repository = {
    lockVariant: vi.fn().mockResolvedValue(true),
    findAdjustment: vi.fn().mockResolvedValue(null),
    getBalance: vi.fn().mockResolvedValue({ onHand: 4, reserved: 2 }),
    saveOnHand: vi.fn(),
    appendAdjustment: vi.fn().mockResolvedValue(true),
  } satisfies InventoryWriteRepository;
  return {
    repository,
    execute: adjustStockUseCase(
      (operation) => operation(repository),
      () => createdAt,
    ),
  };
}

it("records the actor and adjusts stock with one locked transaction", async () => {
  const { execute, repository } = setup();
  expect(await execute(command)).toEqual(adjustment);
  expect(repository.lockVariant).toHaveBeenCalledWith(command.variantId);
  expect(repository.appendAdjustment).toHaveBeenCalledWith(adjustment);
  expect(repository.saveOnHand).toHaveBeenCalledWith(command.variantId, 9);
});

it("returns the original result for a retry and rejects a reused reference with different input", async () => {
  const { execute, repository } = setup();
  repository.findAdjustment.mockResolvedValue(adjustment);
  expect(await execute(command)).toEqual(adjustment);
  await expect(execute({ ...command, delta: 6 })).rejects.toMatchObject({
    reasonCode: "stock_operation_conflict",
  });
  expect(repository.saveOnHand).not.toHaveBeenCalled();
  expect(repository.appendAdjustment).not.toHaveBeenCalled();
});
