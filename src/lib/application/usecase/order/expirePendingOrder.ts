import "server-only";
import type {
  ExpiringOrderRepository,
  OrderTransaction,
} from "@/lib/application/port/order";

export function expirePendingOrderUseCase(
  transact: OrderTransaction<ExpiringOrderRepository>,
  clock: () => Date,
) {
  return (id: string) =>
    transact(async (repository) => {
      const now = clock();
      if (!(await repository.lockDueOrder(id, now))) return false;

      await releaseOrderReservation(repository, id);
      await repository.cancel(id, now);
      return true;
    });
}

export async function releaseOrderReservation(
  repository: Pick<
    ExpiringOrderRepository,
    "listReservedLines" | "lockVariants" | "release"
  >,
  id: string,
) {
  const lines = (await repository.listReservedLines(id)).sort((a, b) =>
    a.variantId.localeCompare(b.variantId, "en"),
  );
  if (
    !(await repository.lockVariants(lines.map(({ variantId }) => variantId)))
  ) {
    throw new Error("Order reservation references a missing variant");
  }
  for (const line of lines) {
    if (!(await repository.release(line.variantId, line.quantity))) {
      throw new Error("Order reservation exceeds the stored reserved balance");
    }
  }
}
