import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { OrderTransaction } from "@/lib/application/port/order";
import type {
  PaymentReceiptOutcome,
  PaymentSettlementRepository,
  VerifiedPayment,
} from "@/lib/application/port/payment";
import { invalidInput } from "@/lib/domain/errors";

export function applyVerifiedPaymentUseCase(
  transact: OrderTransaction<PaymentSettlementRepository>,
  clock: () => Date,
) {
  return async (payment: VerifiedPayment): Promise<PaymentReceiptOutcome> => {
    if (
      !/^[a-z0-9_-]{1,80}$/.test(payment.provider) ||
      !payment.reference.trim() ||
      payment.reference.length > 180 ||
      !/^(0|[1-9][0-9]{0,23})$/.test(payment.amountToman)
    ) {
      throw invalidInput("invalid verified payment");
    }

    return transact(async (repository) => {
      const order = await repository.lockPaymentOrder(payment.orderId);
      if (!order) throw notFound("order_not_found", "order not found");

      const existing = await repository.findReceipt(
        payment.provider,
        payment.reference,
      );
      if (existing) {
        if (
          existing.orderId !== payment.orderId ||
          existing.amountToman !== payment.amountToman
        ) {
          throw conflict(
            "payment_reference_taken",
            "payment reference already recorded",
          );
        }
        return existing.outcome;
      }

      const now = clock();
      let outcome: PaymentReceiptOutcome = "applied";
      if (payment.amountToman !== order.payableToman)
        outcome = "amount_mismatch";
      else if (order.status !== "pending_payment") outcome = "order_closed";
      else if (order.reservationExpiresAt <= now)
        outcome = "reservation_expired";

      if (
        !(await repository.saveReceipt({
          ...payment,
          outcome,
          recordedAt: now,
        }))
      ) {
        throw conflict(
          "payment_reference_taken",
          "payment reference already recorded",
        );
      }
      if (outcome !== "applied") return outcome;

      const lines = await repository.listReservedLines(payment.orderId);
      if (
        !lines.length ||
        !(await repository.lockVariants(
          lines.map(({ variantId }) => variantId),
        ))
      ) {
        throw new Error("Payment order has an invalid stock reservation");
      }
      for (const line of lines) {
        if (
          !(await repository.consumeReserved(line.variantId, line.quantity))
        ) {
          throw new Error(
            "Payment quantity exceeds the reserved stock balance",
          );
        }
      }
      await repository.markPaid(payment.orderId, now);
      await repository.enqueuePaymentReceipt(payment.orderId, now);
      return outcome;
    });
  };
}
