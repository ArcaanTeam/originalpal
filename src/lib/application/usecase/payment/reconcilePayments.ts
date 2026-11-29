import "server-only";
import type { PaymentReceiptOutcome } from "@/lib/application/port/payment";

const batchSize = 5;

export function reconcilePaymentsUseCase(dependencies: {
  claim(now: Date, limit: number): Promise<string[]>;
  confirm(authority: string): Promise<PaymentReceiptOutcome | null>;
  markResolved(authority: string): Promise<void>;
  onFailure(authority: string, error: unknown): void;
  now(): Date;
}) {
  return async () => {
    const { claim, confirm, markResolved, onFailure, now } = dependencies;
    const authorities = await claim(now(), batchSize);
    const result = {
      scanned: authorities.length,
      resolved: 0,
      pending: 0,
      failed: 0,
    };

    await Promise.all(
      authorities.map(async (authority) => {
        try {
          const outcome = await confirm(authority);
          if (outcome === null) {
            result.pending++;
          } else {
            await markResolved(authority);
            result.resolved++;
          }
        } catch (error) {
          result.failed++;
          onFailure(authority, error);
        }
      }),
    );

    return result;
  };
}
