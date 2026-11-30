import type { OrderStatus } from "@/lib/domain/order/order";

export type CheckoutStage = "payment" | "success" | "failed";

export function checkoutNotice(value: unknown) {
  return value === "cancelled" || value === "unconfirmed" || value === "review"
    ? value
    : undefined;
}

export function checkoutStage(
  status: OrderStatus,
  notice?: unknown,
): CheckoutStage {
  if (status === "cancelled") return "failed";
  if (status !== "pending_payment") return "success";
  return checkoutNotice(notice) ? "failed" : "payment";
}

export function checkoutHref(
  id: string,
  stage: CheckoutStage,
  notice?: unknown,
) {
  const params = new URLSearchParams({ order: id });
  const outcome = checkoutNotice(notice);
  if (stage === "failed" && outcome) params.set("payment", outcome);
  return `/store/checkout/${stage}?${params}`;
}
