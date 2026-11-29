import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type {
  InventoryTransaction,
  StockAdjustment,
} from "@/lib/application/port/inventory";
import { invalidInput } from "@/lib/domain/errors";
import { adjustOnHand } from "@/lib/domain/inventory/stock";

export type AdjustStockCommand = Omit<
  StockAdjustment,
  "balanceAfter" | "createdAt"
>;

export function adjustStockUseCase(
  runTransaction: InventoryTransaction,
  now: () => Date,
) {
  return async (input: AdjustStockCommand) => {
    const reason = input.reason.trim();
    if (!reason || reason.length > 300)
      throw invalidInput("stock adjustment reason is required");

    return runTransaction(async (repository) => {
      if (!(await repository.lockVariant(input.variantId))) {
        throw notFound("stock_variant_not_found", "product variant not found");
      }
      const existing = await repository.findAdjustment(input.id);
      if (existing) {
        if (
          existing.variantId === input.variantId &&
          existing.actorId === input.actorId &&
          existing.delta === input.delta &&
          existing.reason === reason
        )
          return existing;
        throw conflict(
          "stock_operation_conflict",
          "adjustment reference already used",
        );
      }

      const balance = await repository.getBalance(input.variantId);
      const balanceAfter = adjustOnHand(
        balance ?? { onHand: 0, reserved: 0 },
        input.delta,
      );
      const adjustment = { ...input, reason, balanceAfter, createdAt: now() };
      if (!(await repository.appendAdjustment(adjustment))) {
        throw conflict(
          "stock_operation_conflict",
          "adjustment reference already used",
        );
      }
      await repository.saveOnHand(input.variantId, balanceAfter);
      return adjustment;
    });
  };
}
