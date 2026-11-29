import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { OrderTransaction } from "@/lib/application/port/order";
import { invalidInput } from "@/lib/domain/errors";
import type { OrderStatus } from "@/lib/domain/order/order";

export type FulfillmentStatus = "processing" | "shipped" | "delivered";
export interface FulfillmentChange {
  orderId: string;
  actorId: string;
  status: FulfillmentStatus;
  carrier?: string;
  trackingCode?: string;
}

export interface FulfillmentRepository {
  lockStatus(orderId: string): Promise<OrderStatus | null>;
  save(change: FulfillmentChange & { createdAt: Date }): Promise<void>;
}

const prerequisite = {
  processing: "paid",
  shipped: "processing",
  delivered: "shipped",
} as const;

export function advanceFulfillmentUseCase(
  transact: OrderTransaction<FulfillmentRepository>,
  clock: () => Date,
) {
  return (command: FulfillmentChange) =>
    transact(async (repository) => {
      const current = await repository.lockStatus(command.orderId);
      if (!current) throw notFound("order_not_found", "order not found");
      if (current === command.status) return;
      if (current !== prerequisite[command.status]) {
        throw conflict(
          "order_fulfillment_conflict",
          "order no longer allows this transition",
        );
      }

      const carrier = command.carrier?.trim();
      const trackingCode = command.trackingCode?.trim();
      if (
        command.status === "shipped" &&
        (!carrier ||
          !trackingCode ||
          carrier.length > 100 ||
          trackingCode.length > 100)
      ) {
        throw invalidInput(
          "dispatch requires a valid carrier and tracking code",
        );
      }
      await repository.save({
        orderId: command.orderId,
        actorId: command.actorId,
        status: command.status,
        ...(command.status === "shipped" && { carrier, trackingCode }),
        createdAt: clock(),
      });
    });
}
