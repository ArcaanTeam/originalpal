import type { OrderStatus } from "@/lib/domain/order/order";

export const PAYMENT_RECEIPT_OUTCOMES = [
  "applied",
  "amount_mismatch",
  "reservation_expired",
  "order_closed",
] as const;
export type PaymentReceiptOutcome = (typeof PAYMENT_RECEIPT_OUTCOMES)[number];

export interface VerifiedPayment {
  orderId: string;
  provider: string;
  reference: string;
  amountToman: string;
}

export interface PaymentReceipt extends VerifiedPayment {
  outcome: PaymentReceiptOutcome;
  recordedAt: Date;
}

export interface PaymentSettlementRepository {
  lockPaymentOrder(id: string): Promise<{
    status: OrderStatus;
    payableToman: string;
    reservationExpiresAt: Date;
  } | null>;
  findReceipt(
    provider: string,
    reference: string,
  ): Promise<PaymentReceipt | null>;
  saveReceipt(receipt: PaymentReceipt): Promise<boolean>;
  listReservedLines(
    orderId: string,
  ): Promise<{ variantId: string; quantity: number }[]>;
  lockVariants(ids: string[]): Promise<boolean>;
  consumeReserved(variantId: string, quantity: number): Promise<boolean>;
  markPaid(id: string, now: Date): Promise<void>;
  enqueuePaymentReceipt(orderId: string, now: Date): Promise<void>;
}

export type PaymentRequest = Pick<VerifiedPayment, "orderId" | "amountToman">;

export interface PaymentAttempt extends PaymentRequest {
  provider: string;
  authority: string;
}

export interface PaymentAttemptRepository {
  save(attempt: PaymentAttempt): Promise<boolean>;
  find(provider: string, authority: string): Promise<PaymentAttempt | null>;
}

export interface PaymentGateway {
  readonly provider: string;
  start(request: PaymentRequest): Promise<{ authority: string }>;
  verify(
    authority: string,
    attempt: PaymentAttempt,
  ): Promise<VerifiedPayment | null>;
}
