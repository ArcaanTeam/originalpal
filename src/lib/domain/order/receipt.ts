import type { OrderStatus } from "./order";

export function canReadOrderReceipt(status: OrderStatus): boolean {
  return (
    status === "paid" ||
    status === "processing" ||
    status === "shipped" ||
    status === "delivered"
  );
}
