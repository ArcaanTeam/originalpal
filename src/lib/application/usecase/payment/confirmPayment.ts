import "server-only";
import type {
  PaymentAttemptRepository,
  PaymentGateway,
  PaymentReceiptOutcome,
  VerifiedPayment,
} from "@/lib/application/port/payment";

export function confirmPaymentUseCase(
  attempts: Pick<PaymentAttemptRepository, "find">,
  gateway: Pick<PaymentGateway, "verify">,
  settle: (payment: VerifiedPayment) => Promise<PaymentReceiptOutcome>,
) {
  return async (
    provider: string,
    authority: string,
  ): Promise<PaymentReceiptOutcome | null> => {
    const attempt = await attempts.find(provider, authority);
    if (!attempt) return null;

    const payment = await gateway.verify(authority, attempt);
    if (
      !payment ||
      payment.orderId !== attempt.orderId ||
      payment.provider !== attempt.provider ||
      payment.amountToman !== attempt.amountToman
    ) {
      return null;
    }

    return settle(payment);
  };
}
