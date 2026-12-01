import "server-only";
import { conflict, invalid, notFound } from "@/lib/application/errors";
import type { OrderTransaction } from "@/lib/application/port/order";
import type { OrderStatus } from "@/lib/domain/order/order";
import { earliestReturnableDelivery } from "@/lib/domain/order/returnWindow";

export interface ReturnRequestInput {
  customerId: string;
  orderId: string;
  variantId: string;
  quantity: number;
  reason: string;
  description: string;
}

export interface ReturnRequestRepository {
  find(
    customerId: string,
    orderId: string,
    variantId: string,
  ): Promise<{
    status: OrderStatus;
    quantity: number;
    deliveredAt: Date;
  } | null>;
  save(
    input: Omit<ReturnRequestInput, "customerId"> & {
      id: string;
      createdAt: Date;
    },
  ): Promise<boolean>;
}

export function requestReturnUseCase(
  transact: OrderTransaction<ReturnRequestRepository>,
  id: () => string,
  now: () => Date,
) {
  return async (input: ReturnRequestInput) => {
    const reason = input.reason.trim();
    const description = input.description.trim();
    if (
      !Number.isInteger(input.quantity) ||
      input.quantity < 1 ||
      !reason ||
      reason.length > 120 ||
      description.length > 3000
    ) {
      throw invalid("return_invalid", "invalid return request");
    }

    return transact(async (repository) => {
      const line = await repository.find(
        input.customerId,
        input.orderId,
        input.variantId,
      );
      if (!line)
        throw notFound("return_order_not_found", "order line not found");
      if (line.status !== "delivered" || input.quantity > line.quantity) {
        throw conflict(
          "return_ineligible",
          "order line is not eligible for return",
        );
      }
      const createdAt = now();
      if (
        line.deliveredAt < earliestReturnableDelivery(createdAt) ||
        line.deliveredAt > createdAt
      ) {
        throw conflict("return_window_closed", "the return window is closed");
      }
      const requestId = id();
      if (
        !(await repository.save({
          orderId: input.orderId,
          variantId: input.variantId,
          quantity: input.quantity,
          id: requestId,
          reason,
          description,
          createdAt,
        }))
      ) {
        throw conflict(
          "return_already_requested",
          "return already requested for this order line",
        );
      }
      return requestId;
    });
  };
}
