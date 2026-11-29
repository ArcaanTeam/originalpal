import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { OrderTransaction } from "@/lib/application/port/order";
import type {
  WalletRefundCommand,
  WalletRefundRepository,
} from "@/lib/application/port/returns";

export function refundToWallet(
  transact: OrderTransaction<WalletRefundRepository>,
) {
  return (command: WalletRefundCommand) =>
    transact(async (repository) => {
      const basis = await repository.findRefundBasis(command.returnId);
      if (!basis)
        throw notFound("return_not_found", "return request not found");
      if (basis.status !== "received")
        throw conflict(
          "return_state_conflict",
          "return is not awaiting a refund",
        );

      const total = BigInt(basis.itemsTotalToman);
      const net = total - BigInt(basis.itemsDiscountToman);
      const start = BigInt(basis.precedingItemsToman);
      const end = start + BigInt(basis.priceToman) * BigInt(basis.quantity);
      if (
        !basis.customerId ||
        basis.paidToman !== basis.payableToman ||
        net <= BigInt(0) ||
        net > total ||
        net > BigInt(basis.payableToman) ||
        start < BigInt(0) ||
        end > total ||
        end <= start
      ) {
        throw conflict(
          "return_refund_unavailable",
          "return has no refundable confirmed payment",
        );
      }

      // Allocate rounding across merchandise in a stable variant order.
      const amount = (end * net) / total - (start * net) / total;
      if (amount <= BigInt(0))
        throw conflict(
          "return_refund_unavailable",
          "return has no refundable merchandise value",
        );

      if (
        !(await repository.creditRefund({
          ...command,
          customerId: basis.customerId,
          amountToman: amount.toString(),
        }))
      ) {
        throw conflict(
          "return_state_conflict",
          "return request status has changed",
        );
      }
    });
}
