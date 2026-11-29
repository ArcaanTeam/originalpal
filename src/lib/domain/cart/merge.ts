import { MAX_CART_LINES, MAX_CART_QUANTITY, type CartLineInput } from "./quote";

export function mergeCartLines(
  account: CartLineInput[],
  guest: CartLineInput[],
) {
  const existing = new Map(
    account.map((line) => [line.variantId, line.quantity]),
  );
  const changes: { variantId: string; quantity: number }[] = [];

  for (const line of guest) {
    const current = existing.get(line.variantId) ?? 0;
    if (!line.product || (!current && existing.size >= MAX_CART_LINES))
      continue;
    const quantity = Math.min(
      current + line.quantity,
      line.available,
      MAX_CART_QUANTITY,
    );
    if (quantity <= current) continue;
    existing.set(line.variantId, quantity);
    changes.push({ variantId: line.variantId, quantity });
  }
  return changes;
}
