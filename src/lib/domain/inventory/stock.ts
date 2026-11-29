import { invalidInput } from "@/lib/domain/errors";

export const MAX_STOCK = 2_147_483_647;
export const DEFAULT_LOW_STOCK_THRESHOLD = 5;

export function adjustOnHand(
  balance: { onHand: number; reserved: number },
  delta: number,
): number {
  if (
    !Number.isSafeInteger(delta) ||
    delta === 0 ||
    Math.abs(delta) > MAX_STOCK
  ) {
    throw invalidInput("stock adjustment must be a nonzero whole number");
  }
  const next = balance.onHand + delta;
  if (next < balance.reserved || next > MAX_STOCK) {
    throw invalidInput(
      "stock adjustment would exceed available inventory bounds",
    );
  }
  return next;
}
