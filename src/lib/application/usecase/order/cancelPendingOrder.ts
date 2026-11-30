import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type {
  CancellableOrderRepository,
  OrderTransaction,
} from "@/lib/application/port/order";
import type { OrderAccess } from "@/lib/domain/order/order";
import { releaseOrderReservation } from "./expirePendingOrder";

export function cancelPendingOrderUseCase(
  transact: OrderTransaction<CancellableOrderRepository>,
  clock: () => Date,
) {
  return (id: string, access: OrderAccess) =>
    transact(async (repository) => {
      const now = clock();
      const status = await repository.lockOwnedOrder(id, access, now);
      if (!status) throw notFound("order_not_found", "order not found");
      if (status === "cancelled") return;
      if (status !== "pending_payment")
        throw conflict(
          "order_cancellation_unavailable",
          "only unpaid orders can be cancelled",
        );
      await releaseOrderReservation(repository, id);
      await repository.cancel(id, now);
    });
}
