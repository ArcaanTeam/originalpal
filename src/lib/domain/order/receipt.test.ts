import { expect, it } from "vitest";
import { canReadOrderReceipt } from "./receipt";

it.each(["paid", "processing", "shipped", "delivered"] as const)(
  "allows a receipt for %s orders",
  (status) => {
    expect(canReadOrderReceipt(status)).toBe(true);
  },
);

it.each(["pending_payment", "cancelled"] as const)(
  "withholds a receipt for %s orders",
  (status) => {
    expect(canReadOrderReceipt(status)).toBe(false);
  },
);
